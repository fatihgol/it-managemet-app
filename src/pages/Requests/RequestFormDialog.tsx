import { useState, useEffect } from 'react';
import { Grid, TextField, MenuItem } from '@mui/material';
import type { ServiceRequest } from '../../types/request.types';
import { useRequests } from '../../hooks/useRequests';
import { useInventory } from '../../hooks/useInventory';
import FormDialog from '../../components/common/FormDialog';
import { REQUEST_STATUSES, REQUEST_PRIORITIES, IT_DEPARTMENTS } from '../../utils/constants';

type FormData = Omit<ServiceRequest, 'id' | 'requestNo' | 'createdAt' | 'updatedAt'>;

function emptyForm(): FormData {
  return {
    categoryId: '', categoryName: '',
    subCategoryId: '', subCategoryName: '',
    requesterName: '', requesterEmail: '', requesterDepartment: '', requesterPhone: '',
    title: '', description: '', priority: 'Orta', status: 'Yeni', justification: '',
    inventoryId: '', inventoryName: '',
    assignedTo: '', assignedDepartment: '',
    requiresApproval: false, approvalNote: '', approvedBy: '', approvedAt: '', rejectionReason: '',
    resolutionNote: '', resolvedAt: '', slaDeadline: '',
    changeId: '', changeNo: '',
    projectId: '', projectNo: '',
    incidentId: '', incidentNo: '',
    attachments: [], activityLog: [],
  };
}

interface Props {
  open: boolean;
  onClose: () => void;
  initialData?: ServiceRequest | null;
  presetCategoryId?: string;
  presetSubCategoryId?: string;
}

export default function RequestFormDialog({ open, onClose, initialData, presetCategoryId, presetSubCategoryId }: Props) {
  const { addRequest, updateRequest, categories } = useRequests();
  const { items: inventoryItems } = useInventory();
  const [form, setForm] = useState<FormData>(emptyForm());

  useEffect(() => {
    if (initialData) {
      const { id, requestNo, createdAt, updatedAt, ...rest } = initialData;
      void id; void requestNo; void createdAt; void updatedAt;
      setForm(rest);
    } else {
      const base = emptyForm();
      if (presetCategoryId) {
        const cat = categories.find(c => c.id === presetCategoryId);
        if (cat) {
          base.categoryId = cat.id;
          base.categoryName = cat.name;
          base.assignedDepartment = cat.defaultDepartment;
          base.requiresApproval = false;
        }
        if (presetSubCategoryId) {
          const sub = cat?.subCategories.find(s => s.id === presetSubCategoryId);
          if (sub) {
            base.subCategoryId = sub.id;
            base.subCategoryName = sub.name;
            base.requiresApproval = sub.approvalRequired;
            if (sub.slaHours > 0) {
              const deadline = new Date();
              deadline.setHours(deadline.getHours() + sub.slaHours);
              base.slaDeadline = deadline.toISOString();
            }
          }
        }
      }
      setForm(base);
    }
  }, [initialData, open, presetCategoryId, presetSubCategoryId, categories]);

  const set = (field: keyof FormData, value: unknown) =>
    setForm(prev => ({ ...prev, [field]: value }));

  const handleCategoryChange = (catId: string) => {
    const cat = categories.find(c => c.id === catId);
    setForm(prev => ({
      ...prev,
      categoryId: catId,
      categoryName: cat?.name ?? '',
      assignedDepartment: cat?.defaultDepartment ?? prev.assignedDepartment,
      subCategoryId: '',
      subCategoryName: '',
    }));
  };

  const handleSubCategoryChange = (subId: string) => {
    const cat = categories.find(c => c.id === form.categoryId);
    const sub = cat?.subCategories.find(s => s.id === subId);
    let slaDeadline = '';
    if (sub && sub.slaHours > 0) {
      const d = new Date();
      d.setHours(d.getHours() + sub.slaHours);
      slaDeadline = d.toISOString();
    }
    setForm(prev => ({
      ...prev,
      subCategoryId: subId,
      subCategoryName: sub?.name ?? '',
      requiresApproval: sub?.approvalRequired ?? false,
      slaDeadline,
    }));
  };

  const handleInventoryChange = (id: string) => {
    const inv = inventoryItems.find(i => i.id === id);
    setForm(prev => ({ ...prev, inventoryId: id, inventoryName: inv?.name ?? '' }));
  };

  const handleSubmit = () => {
    if (initialData) {
      updateRequest(initialData.id, form);
    } else {
      addRequest(form);
    }
    onClose();
  };

  const selectedCategory = categories.find(c => c.id === form.categoryId);

  return (
    <FormDialog
      open={open}
      title={initialData ? 'Talebi Düzenle' : 'Yeni Talep'}
      onClose={onClose}
      onSubmit={handleSubmit}
      maxWidth="md"
    >
      <Grid container spacing={2}>
        <Grid size={{ xs: 12, md: 6 }}>
          <TextField select fullWidth label="Kategori *" value={form.categoryId}
            onChange={e => handleCategoryChange(e.target.value)}>
            <MenuItem value="">Seçiniz</MenuItem>
            {categories.filter(c => c.active).map(c => (
              <MenuItem key={c.id} value={c.id}>{c.icon} {c.name}</MenuItem>
            ))}
          </TextField>
        </Grid>
        <Grid size={{ xs: 12, md: 6 }}>
          <TextField select fullWidth label="Alt Kategori" value={form.subCategoryId}
            onChange={e => handleSubCategoryChange(e.target.value)}
            disabled={!form.categoryId}>
            <MenuItem value="">Seçiniz</MenuItem>
            {selectedCategory?.subCategories.filter(s => s.active).map(s => (
              <MenuItem key={s.id} value={s.id}>{s.name}</MenuItem>
            ))}
          </TextField>
        </Grid>
        <Grid size={{ xs: 12 }}>
          <TextField fullWidth label="Başlık *" value={form.title}
            onChange={e => set('title', e.target.value)} />
        </Grid>
        <Grid size={{ xs: 12 }}>
          <TextField fullWidth multiline rows={3} label="Açıklama" value={form.description}
            onChange={e => set('description', e.target.value)} />
        </Grid>
        <Grid size={{ xs: 12 }}>
          <TextField fullWidth multiline rows={2} label="Gerekçe" value={form.justification}
            onChange={e => set('justification', e.target.value)} />
        </Grid>
        <Grid size={{ xs: 12, md: 6 }}>
          <TextField select fullWidth label="Öncelik" value={form.priority}
            onChange={e => set('priority', e.target.value)}>
            {REQUEST_PRIORITIES.map(p => <MenuItem key={p} value={p}>{p}</MenuItem>)}
          </TextField>
        </Grid>
        <Grid size={{ xs: 12, md: 6 }}>
          <TextField select fullWidth label="Durum" value={form.status}
            onChange={e => set('status', e.target.value)}>
            {REQUEST_STATUSES.map(s => <MenuItem key={s} value={s}>{s}</MenuItem>)}
          </TextField>
        </Grid>
        <Grid size={{ xs: 12, md: 6 }}>
          <TextField fullWidth label="Talep Eden *" value={form.requesterName}
            onChange={e => set('requesterName', e.target.value)} />
        </Grid>
        <Grid size={{ xs: 12, md: 6 }}>
          <TextField fullWidth label="E-posta" value={form.requesterEmail}
            onChange={e => set('requesterEmail', e.target.value)} />
        </Grid>
        <Grid size={{ xs: 12, md: 6 }}>
          <TextField fullWidth label="Departman" value={form.requesterDepartment}
            onChange={e => set('requesterDepartment', e.target.value)} />
        </Grid>
        <Grid size={{ xs: 12, md: 6 }}>
          <TextField fullWidth label="Telefon" value={form.requesterPhone}
            onChange={e => set('requesterPhone', e.target.value)} />
        </Grid>
        <Grid size={{ xs: 12, md: 6 }}>
          <TextField select fullWidth label="İlgili Sistem" value={form.inventoryId}
            onChange={e => handleInventoryChange(e.target.value)}>
            <MenuItem value="">Yok</MenuItem>
            {inventoryItems.map(i => <MenuItem key={i.id} value={i.id}>{i.name}</MenuItem>)}
          </TextField>
        </Grid>
        <Grid size={{ xs: 12, md: 6 }}>
          <TextField select fullWidth label="Atanan Departman" value={form.assignedDepartment}
            onChange={e => set('assignedDepartment', e.target.value)}>
            <MenuItem value="">Seçiniz</MenuItem>
            {IT_DEPARTMENTS.map(d => <MenuItem key={d} value={d}>{d}</MenuItem>)}
          </TextField>
        </Grid>
        <Grid size={{ xs: 12, md: 6 }}>
          <TextField fullWidth label="Atanan Kişi" value={form.assignedTo}
            onChange={e => set('assignedTo', e.target.value)} />
        </Grid>
      </Grid>
    </FormDialog>
  );
}
