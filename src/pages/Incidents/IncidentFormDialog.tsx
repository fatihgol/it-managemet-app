import { useState, useEffect } from 'react';
import {
  Grid, TextField, MenuItem, FormControlLabel, Switch,
} from '@mui/material';
import { v4 as uuidv4 } from 'uuid';
import type { IncidentRecord } from '../../types/incident.types';
import { useIncidents, calculatePriority } from '../../hooks/useIncidents';
import { useInventory } from '../../hooks/useInventory';
import FormDialog from '../../components/common/FormDialog';
import {
  INCIDENT_RECORD_TYPES, INCIDENT_CATEGORIES, INCIDENT_STATUSES,
  INCIDENT_URGENCIES, INCIDENT_IMPACTS, IT_DEPARTMENTS,
} from '../../utils/constants';

type FormData = Omit<IncidentRecord, 'id' | 'incidentNo' | 'createdAt' | 'updatedAt'>;

function emptyForm(): FormData {
  return {
    recordType: 'Olay',
    reporterName: '', reporterEmail: '', reporterPhone: '',
    reporterDepartment: '', reporterLocation: '', reporterIpAddress: '',
    title: '', description: '', category: 'Diğer',
    urgency: 'Orta', impact: 'Bireysel', priority: 'Düşük',
    inventoryId: '', inventoryName: '',
    isPreviouslyReported: false, relatedIncidentId: '', relatedIncidentNo: '',
    hasReproductionSteps: false, reproductionSteps: '',
    status: 'Yeni', assignedTo: '', assignedDepartment: '',
    resolutionNote: '', workaround: '', resolvedAt: '', closedAt: '', rootCause: '',
    linkedIncidentIds: [],
    problemId: '', problemNo: '',
    changeId: '', changeNo: '',
    requestId: '', requestNo: '',
    sdlcItemId: '', sdlcItemNo: '',
    attachments: [], activityLog: [],
  };
}

interface Props {
  open: boolean;
  onClose: () => void;
  initialData?: IncidentRecord | null;
}

export default function IncidentFormDialog({ open, onClose, initialData }: Props) {
  const { addIncident, updateIncident } = useIncidents();
  const { items: inventoryItems } = useInventory();
  const [form, setForm] = useState<FormData>(emptyForm());

  useEffect(() => {
    if (initialData) {
      const { id, incidentNo, createdAt, updatedAt, ...rest } = initialData;
      void id; void incidentNo; void createdAt; void updatedAt;
      setForm(rest);
    } else {
      setForm(emptyForm());
    }
  }, [initialData, open]);

  const set = (field: keyof FormData, value: unknown) =>
    setForm(prev => {
      const updated = { ...prev, [field]: value };
      if (field === 'urgency' || field === 'impact') {
        updated.priority = calculatePriority(
          field === 'urgency' ? value as never : prev.urgency,
          field === 'impact' ? value as never : prev.impact,
        );
      }
      return updated;
    });

  const handleInventoryChange = (id: string) => {
    const inv = inventoryItems.find(i => i.id === id);
    setForm(prev => ({ ...prev, inventoryId: id, inventoryName: inv?.name ?? '' }));
  };

  const handleSubmit = () => {
    if (initialData) {
      updateIncident(initialData.id, form);
    } else {
      addIncident(form);
    }
    onClose();
  };

  void uuidv4;

  return (
    <FormDialog
      open={open}
      title={initialData ? 'Kaydı Düzenle' : 'Yeni Kayıt (Admin)'}
      onClose={onClose}
      onSubmit={handleSubmit}
      maxWidth="md"
    >
      <Grid container spacing={2}>
        <Grid size={{ xs: 12, md: 4 }}>
          <TextField select fullWidth label="Kayıt Tipi *" value={form.recordType}
            onChange={e => set('recordType', e.target.value)}>
            {INCIDENT_RECORD_TYPES.map(t => <MenuItem key={t} value={t}>{t}</MenuItem>)}
          </TextField>
        </Grid>
        <Grid size={{ xs: 12, md: 4 }}>
          <TextField select fullWidth label="Durum" value={form.status}
            onChange={e => set('status', e.target.value)}>
            {INCIDENT_STATUSES.map(s => <MenuItem key={s} value={s}>{s}</MenuItem>)}
          </TextField>
        </Grid>
        <Grid size={{ xs: 12, md: 4 }}>
          <TextField select fullWidth label="Sistem" value={form.inventoryId}
            onChange={e => handleInventoryChange(e.target.value)}>
            <MenuItem value="">Seçiniz</MenuItem>
            {inventoryItems.map(i => <MenuItem key={i.id} value={i.id}>{i.name}</MenuItem>)}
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
        <Grid size={{ xs: 12, md: 4 }}>
          <TextField select fullWidth label="Kategori" value={form.category}
            onChange={e => set('category', e.target.value)}>
            {INCIDENT_CATEGORIES.map(c => <MenuItem key={c} value={c}>{c}</MenuItem>)}
          </TextField>
        </Grid>
        <Grid size={{ xs: 12, md: 4 }}>
          <TextField select fullWidth label="Aciliyet" value={form.urgency}
            onChange={e => set('urgency', e.target.value)}>
            {INCIDENT_URGENCIES.map(u => <MenuItem key={u} value={u}>{u}</MenuItem>)}
          </TextField>
        </Grid>
        <Grid size={{ xs: 12, md: 4 }}>
          <TextField select fullWidth label="Etki" value={form.impact}
            onChange={e => set('impact', e.target.value)}>
            {INCIDENT_IMPACTS.map(i => <MenuItem key={i} value={i}>{i}</MenuItem>)}
          </TextField>
        </Grid>
        <Grid size={{ xs: 12, md: 6 }}>
          <TextField fullWidth label="Atanan Kişi" value={form.assignedTo}
            onChange={e => set('assignedTo', e.target.value)} />
        </Grid>
        <Grid size={{ xs: 12, md: 6 }}>
          <TextField select fullWidth label="Atanan Departman" value={form.assignedDepartment}
            onChange={e => set('assignedDepartment', e.target.value)}>
            <MenuItem value="">Seçiniz</MenuItem>
            {IT_DEPARTMENTS.map(d => <MenuItem key={d} value={d}>{d}</MenuItem>)}
          </TextField>
        </Grid>
        <Grid size={{ xs: 12, md: 6 }}>
          <TextField fullWidth label="Bildiren Kişi" value={form.reporterName}
            onChange={e => set('reporterName', e.target.value)} />
        </Grid>
        <Grid size={{ xs: 12, md: 6 }}>
          <TextField fullWidth label="Bildiren E-posta" value={form.reporterEmail}
            onChange={e => set('reporterEmail', e.target.value)} />
        </Grid>
        <Grid size={{ xs: 12 }}>
          <TextField fullWidth multiline rows={2} label="Çözüm Notu" value={form.resolutionNote}
            onChange={e => set('resolutionNote', e.target.value)} />
        </Grid>
        <Grid size={{ xs: 12 }}>
          <TextField fullWidth multiline rows={2} label="Kök Neden" value={form.rootCause}
            onChange={e => set('rootCause', e.target.value)} />
        </Grid>
        {form.recordType === 'Bilinen Hata' && (
          <Grid size={{ xs: 12 }}>
            <TextField fullWidth multiline rows={2} label="Geçici Çözüm (Workaround)" value={form.workaround}
              onChange={e => set('workaround', e.target.value)} />
          </Grid>
        )}
        <Grid size={{ xs: 12 }}>
          <TextField fullWidth multiline rows={2} label="Notlar / Açıklama (Ek)" value={form.reproductionSteps}
            onChange={e => set('reproductionSteps', e.target.value)} />
        </Grid>
        <Grid size={{ xs: 12 }}>
          <FormControlLabel
            control={<Switch checked={form.hasReproductionSteps}
              onChange={e => set('hasReproductionSteps', e.target.checked)} />}
            label="Yeniden üretim adımları mevcut"
          />
        </Grid>
      </Grid>
    </FormDialog>
  );
}
