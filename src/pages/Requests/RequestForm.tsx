import { useState, useEffect } from 'react';
import {
  Box, Button, Typography, Paper, Grid, TextField, MenuItem,
  Alert, Chip, IconButton,
} from '@mui/material';
import SendIcon from '@mui/icons-material/Send';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useRequests } from '../../hooks/useRequests';
import { useInventory } from '../../hooks/useInventory';
import type { ServiceRequest } from '../../types/request.types';
import { REQUEST_PRIORITIES } from '../../utils/constants';

type FormState = Omit<ServiceRequest, 'id' | 'requestNo' | 'createdAt' | 'updatedAt'>;

function emptyForm(): FormState {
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

export default function RequestForm() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { addRequest, categories } = useRequests();
  const { items: inventoryItems } = useInventory();
  const [form, setForm] = useState<FormState>(emptyForm());
  const [submitted, setSubmitted] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    const catId = searchParams.get('cat');
    const subId = searchParams.get('sub');
    if (catId) {
      const cat = categories.find(c => c.id === catId);
      if (cat) {
        const sub = subId ? cat.subCategories.find(s => s.id === subId) : null;
        let slaDeadline = '';
        if (sub && sub.slaHours > 0) {
          const d = new Date();
          d.setHours(d.getHours() + sub.slaHours);
          slaDeadline = d.toISOString();
        }
        setForm(prev => ({
          ...prev,
          categoryId: cat.id,
          categoryName: cat.name,
          assignedDepartment: cat.defaultDepartment,
          subCategoryId: sub?.id ?? '',
          subCategoryName: sub?.name ?? '',
          requiresApproval: sub?.approvalRequired ?? false,
          slaDeadline,
          status: sub?.approvalRequired ? 'Onay Bekliyor' : 'Yeni',
        }));
      }
    }
  }, [searchParams, categories]);

  const set = (field: keyof FormState, value: unknown) =>
    setForm(prev => ({ ...prev, [field]: value }));

  const validate = () => {
    const e: Record<string, string> = {};
    if (!form.title.trim()) e.title = 'Başlık zorunludur';
    if (!form.requesterName.trim()) e.requesterName = 'Ad zorunludur';
    if (!form.requesterEmail.trim()) e.requesterEmail = 'E-posta zorunludur';
    if (!form.categoryId) e.categoryId = 'Kategori zorunludur';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = () => {
    if (!validate()) return;
    addRequest({
      ...form,
      activityLog: [{
        id: crypto.randomUUID(),
        type: 'Note',
        description: 'Talep oluşturuldu.',
        performedBy: form.requesterName,
        timestamp: new Date().toISOString(),
      }],
    });
    const year = new Date().getFullYear();
    setSubmitted(`REQ-${year}-XXX`);
  };

  const selectedCategory = categories.find(c => c.id === form.categoryId);

  if (submitted) {
    return (
      <Box sx={{ maxWidth: 600, mx: 'auto', mt: 6 }}>
        <Alert severity="success" sx={{ mb: 3 }}>
          <Typography variant="h6" gutterBottom>Talebiniz Alındı!</Typography>
          <Typography>
            IT ekibi talebinizi inceleyecek ve sizinle iletişime geçecektir.
          </Typography>
          {form.requiresApproval && (
            <Typography variant="body2" sx={{ mt: 1 }}>
              Bu talep onay gerektirmektedir. Yönetici onayı beklenmektedir.
            </Typography>
          )}
        </Alert>
        <Box sx={{ display: 'flex', gap: 2 }}>
          <Button variant="outlined" onClick={() => { setForm(emptyForm()); setSubmitted(null); }}>
            Yeni Talep
          </Button>
          <Button variant="contained" onClick={() => navigate('/talepler')}>
            Talep Listesine Git
          </Button>
        </Box>
      </Box>
    );
  }

  return (
    <Box sx={{ maxWidth: 860, mx: 'auto' }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 3 }}>
        <IconButton onClick={() => navigate('/talepler/katalog')}>
          <ArrowBackIcon />
        </IconButton>
        <Typography variant="h5" fontWeight={700}>Talep Formu</Typography>
        {form.categoryName && (
          <Chip label={`${selectedCategory?.icon ?? ''} ${form.categoryName}`} color="primary" />
        )}
        {form.subCategoryName && (
          <Chip label={form.subCategoryName} variant="outlined" />
        )}
        {form.requiresApproval && (
          <Chip label="Onay Gerekli" color="warning" size="small" />
        )}
      </Box>

      {/* Talep Bilgileri */}
      <Paper sx={{ p: 3, mb: 3 }}>
        <Typography variant="subtitle1" fontWeight={700} gutterBottom>Talep Bilgileri</Typography>
        <Grid container spacing={2}>
          {!form.categoryId && (
            <Grid size={{ xs: 12, md: 6 }}>
              <TextField select fullWidth label="Kategori *" value={form.categoryId}
                error={!!errors.categoryId} helperText={errors.categoryId}
                onChange={e => {
                  const cat = categories.find(c => c.id === e.target.value);
                  setForm(prev => ({
                    ...prev, categoryId: e.target.value,
                    categoryName: cat?.name ?? '',
                    assignedDepartment: cat?.defaultDepartment ?? '',
                  }));
                }}>
                <MenuItem value="">Seçiniz</MenuItem>
                {categories.filter(c => c.active).map(c => (
                  <MenuItem key={c.id} value={c.id}>{c.icon} {c.name}</MenuItem>
                ))}
              </TextField>
            </Grid>
          )}
          <Grid size={{ xs: 12 }}>
            <TextField fullWidth label="Başlık *" value={form.title}
              error={!!errors.title} helperText={errors.title}
              onChange={e => set('title', e.target.value)} />
          </Grid>
          <Grid size={{ xs: 12 }}>
            <TextField fullWidth multiline rows={4} label="Açıklama" value={form.description}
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
        </Grid>
      </Paper>

      {/* Talep Eden */}
      <Paper sx={{ p: 3, mb: 3 }}>
        <Typography variant="subtitle1" fontWeight={700} gutterBottom>Talep Eden Bilgileri</Typography>
        <Grid container spacing={2}>
          <Grid size={{ xs: 12, md: 6 }}>
            <TextField fullWidth label="Ad Soyad *" value={form.requesterName}
              error={!!errors.requesterName} helperText={errors.requesterName}
              onChange={e => set('requesterName', e.target.value)} />
          </Grid>
          <Grid size={{ xs: 12, md: 6 }}>
            <TextField fullWidth label="E-posta *" value={form.requesterEmail}
              error={!!errors.requesterEmail} helperText={errors.requesterEmail}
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
        </Grid>
      </Paper>

      {/* İlgili Sistem */}
      <Paper sx={{ p: 3, mb: 3 }}>
        <Typography variant="subtitle1" fontWeight={700} gutterBottom>İlgili Sistem (Opsiyonel)</Typography>
        <TextField select fullWidth label="Sistem" value={form.inventoryId}
          onChange={e => {
            const inv = inventoryItems.find(i => i.id === e.target.value);
            setForm(prev => ({ ...prev, inventoryId: e.target.value, inventoryName: inv?.name ?? '' }));
          }}>
          <MenuItem value="">Yok</MenuItem>
          {inventoryItems.map(i => <MenuItem key={i.id} value={i.id}>{i.name}</MenuItem>)}
        </TextField>
      </Paper>

      <Box sx={{ display: 'flex', gap: 2, justifyContent: 'flex-end' }}>
        <Button variant="outlined" onClick={() => navigate('/talepler/katalog')}>İptal</Button>
        <Button variant="contained" startIcon={<SendIcon />} onClick={handleSubmit}>
          Talebi Gönder
        </Button>
      </Box>
    </Box>
  );
}
