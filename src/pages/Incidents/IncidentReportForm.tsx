import { useState } from 'react';
import {
  Box, Button, Typography, Paper, Grid, TextField, MenuItem,
  FormControlLabel, Radio, RadioGroup, FormLabel, FormControl,
  Alert, Chip,
} from '@mui/material';
import SendIcon from '@mui/icons-material/Send';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import { useNavigate } from 'react-router-dom';
import { useIncidents, calculatePriority } from '../../hooks/useIncidents';
import { useInventory } from '../../hooks/useInventory';
import type { IncidentRecord } from '../../types/incident.types';
import { INCIDENT_CATEGORIES, INCIDENT_URGENCIES } from '../../utils/constants';

type FormState = Omit<IncidentRecord, 'id' | 'incidentNo' | 'createdAt' | 'updatedAt'>;

function emptyForm(): FormState {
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

export default function IncidentReportForm() {
  const navigate = useNavigate();
  const { addIncident, allRecords } = useIncidents();
  const { items: inventoryItems } = useInventory();
  const [form, setForm] = useState<FormState>(emptyForm());
  const [submitted, setSubmitted] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const set = (field: keyof FormState, value: unknown) =>
    setForm(prev => {
      const updated = { ...prev, [field]: value };
      if (field === 'urgency' || field === 'impact') {
        updated.priority = calculatePriority(
          field === 'urgency' ? value as never : prev.urgency,
          field === 'impact' ? value as never : prev.impact,
        );
      }
      if (field === 'inventoryId') {
        const inv = inventoryItems.find(i => i.id === value);
        updated.inventoryName = inv?.name ?? '';
      }
      return updated;
    });

  const validate = () => {
    const e: Record<string, string> = {};
    if (!form.title.trim()) e.title = 'Başlık zorunludur';
    if (!form.reporterName.trim()) e.reporterName = 'Kullanıcı adı zorunludur';
    if (!form.reporterEmail.trim()) e.reporterEmail = 'E-posta zorunludur';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = () => {
    if (!validate()) return;
    let incidentNo = '';
    addIncident({
      ...form,
      activityLog: [{
        id: crypto.randomUUID(),
        type: 'Note',
        description: 'Olay kullanıcı bildirimi formu ile oluşturuldu.',
        performedBy: form.reporterName,
        timestamp: new Date().toISOString(),
      }],
    });
    // Submitted no — find generated record
    const year = new Date().getFullYear();
    const existing = allRecords.filter(r => r.incidentNo.startsWith(`INC-${year}`));
    incidentNo = `INC-${year}-${String(existing.length + 1).padStart(3, '0')}`;
    setSubmitted(incidentNo);
  };

  if (submitted) {
    return (
      <Box sx={{ maxWidth: 600, mx: 'auto', mt: 6 }}>
        <Alert severity="success" sx={{ mb: 3 }}>
          <Typography variant="h6" gutterBottom>Bildiriminiz Alındı!</Typography>
          <Typography>
            Bildirim numaranız: <strong>{submitted}</strong>
          </Typography>
          <Typography variant="body2" sx={{ mt: 1 }}>
            IT ekibi en kısa sürede sizinle iletişime geçecektir.
          </Typography>
        </Alert>
        <Box sx={{ display: 'flex', gap: 2 }}>
          <Button variant="outlined" onClick={() => { setForm(emptyForm()); setSubmitted(null); }}>
            Yeni Bildirim
          </Button>
          <Button variant="contained" onClick={() => navigate('/olaylar')}>
            Olay Listesine Git
          </Button>
        </Box>
      </Box>
    );
  }

  return (
    <Box sx={{ maxWidth: 860, mx: 'auto' }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 3 }}>
        <Button startIcon={<ArrowBackIcon />} onClick={() => navigate('/olaylar')} variant="text">
          Geri
        </Button>
        <Typography variant="h5" fontWeight={700}>Olay Bildirim Formu</Typography>
      </Box>

      {/* Bölüm 1: Sistem / Kullanıcı Bilgisi */}
      <Paper sx={{ p: 3, mb: 3, bgcolor: 'grey.50' }}>
        <Typography variant="subtitle1" fontWeight={700} gutterBottom>
          Bölüm 1: Sistem Bilgisi
        </Typography>
        <Grid container spacing={2}>
          <Grid size={{ xs: 12, md: 6 }}>
            <TextField fullWidth label="Kullanıcı Adı *" value={form.reporterName}
              error={!!errors.reporterName} helperText={errors.reporterName}
              onChange={e => set('reporterName', e.target.value)} />
          </Grid>
          <Grid size={{ xs: 12, md: 6 }}>
            <TextField fullWidth label="IP Adresi" value={form.reporterIpAddress}
              onChange={e => set('reporterIpAddress', e.target.value)} />
          </Grid>
          <Grid size={{ xs: 12, md: 6 }}>
            <TextField fullWidth label="Departman" value={form.reporterDepartment}
              onChange={e => set('reporterDepartment', e.target.value)} />
          </Grid>
          <Grid size={{ xs: 12, md: 6 }}>
            <TextField fullWidth label="Lokasyon" value={form.reporterLocation}
              onChange={e => set('reporterLocation', e.target.value)} />
          </Grid>
          <Grid size={{ xs: 12, md: 6 }}>
            <TextField fullWidth label="E-posta *" value={form.reporterEmail}
              error={!!errors.reporterEmail} helperText={errors.reporterEmail}
              onChange={e => set('reporterEmail', e.target.value)} />
          </Grid>
          <Grid size={{ xs: 12, md: 6 }}>
            <TextField fullWidth label="Telefon" value={form.reporterPhone}
              onChange={e => set('reporterPhone', e.target.value)} />
          </Grid>
        </Grid>
      </Paper>

      {/* Bölüm 2: Bildirim Detayları */}
      <Paper sx={{ p: 3, mb: 3 }}>
        <Typography variant="subtitle1" fontWeight={700} gutterBottom>
          Bölüm 2: Bildirim Detayları
        </Typography>
        <Grid container spacing={2}>
          <Grid size={{ xs: 12 }}>
            <FormControl component="fieldset">
              <FormLabel>Yaşanılan durum daha önce bildirildi mi?</FormLabel>
              <RadioGroup row value={form.isPreviouslyReported ? 'evet' : 'hayir'}
                onChange={e => set('isPreviouslyReported', e.target.value === 'evet')}>
                <FormControlLabel value="hayir" control={<Radio />} label="Hayır" />
                <FormControlLabel value="evet" control={<Radio />} label="Evet" />
              </RadioGroup>
            </FormControl>
            {form.isPreviouslyReported && (
              <TextField select fullWidth size="small" label="Önceki Kayıt" value={form.relatedIncidentId}
                onChange={e => {
                  const found = allRecords.find(r => r.id === e.target.value);
                  setForm(prev => ({
                    ...prev,
                    relatedIncidentId: e.target.value,
                    relatedIncidentNo: found?.incidentNo ?? '',
                  }));
                }} sx={{ mt: 1 }}>
                <MenuItem value="">Seçiniz</MenuItem>
                {allRecords.map(r => (
                  <MenuItem key={r.id} value={r.id}>{r.incidentNo} — {r.title}</MenuItem>
                ))}
              </TextField>
            )}
          </Grid>
          <Grid size={{ xs: 12, md: 6 }}>
            <TextField select fullWidth label="Ortam / Sistem" value={form.inventoryId}
              onChange={e => set('inventoryId', e.target.value)}>
              <MenuItem value="">Seçiniz</MenuItem>
              {inventoryItems.map(i => <MenuItem key={i.id} value={i.id}>{i.name}</MenuItem>)}
            </TextField>
          </Grid>
          <Grid size={{ xs: 12, md: 6 }}>
            <TextField select fullWidth label="Olay Tipi" value={form.category}
              onChange={e => set('category', e.target.value)}>
              {INCIDENT_CATEGORIES.map(c => <MenuItem key={c} value={c}>{c}</MenuItem>)}
            </TextField>
          </Grid>
          <Grid size={{ xs: 12, md: 6 }}>
            <TextField select fullWidth label="Bildirilen Aciliyet" value={form.urgency}
              onChange={e => set('urgency', e.target.value)}>
              {INCIDENT_URGENCIES.map(u => <MenuItem key={u} value={u}>{u}</MenuItem>)}
            </TextField>
          </Grid>
          <Grid size={{ xs: 12, md: 6 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, height: '100%' }}>
              <Typography variant="body2" color="text.secondary">Hesaplanan Öncelik:</Typography>
              <Chip label={form.priority} color={
                form.priority === 'Kritik' ? 'error' : form.priority === 'Yüksek' ? 'warning' :
                form.priority === 'Orta' ? 'info' : 'default'
              } size="small" />
            </Box>
          </Grid>
          <Grid size={{ xs: 12 }}>
            <TextField fullWidth label="Konu *" value={form.title}
              error={!!errors.title} helperText={errors.title}
              onChange={e => set('title', e.target.value)} />
          </Grid>
          <Grid size={{ xs: 12 }}>
            <TextField fullWidth multiline rows={4} label="Açıklama" value={form.description}
              onChange={e => set('description', e.target.value)} />
          </Grid>
          <Grid size={{ xs: 12 }}>
            <FormControl component="fieldset">
              <FormLabel>Olay belirli işlem adımları sonrasında mı oluşuyor?</FormLabel>
              <RadioGroup row value={form.hasReproductionSteps ? 'evet' : 'hayir'}
                onChange={e => set('hasReproductionSteps', e.target.value === 'evet')}>
                <FormControlLabel value="hayir" control={<Radio />} label="Hayır" />
                <FormControlLabel value="evet" control={<Radio />} label="Evet" />
              </RadioGroup>
            </FormControl>
            {form.hasReproductionSteps && (
              <TextField fullWidth multiline rows={3} label="İşlem Adımları"
                value={form.reproductionSteps}
                onChange={e => set('reproductionSteps', e.target.value)}
                sx={{ mt: 1 }} />
            )}
          </Grid>
        </Grid>
      </Paper>

      <Box sx={{ display: 'flex', gap: 2, justifyContent: 'flex-end' }}>
        <Button variant="outlined" onClick={() => navigate('/olaylar')}>İptal</Button>
        <Button variant="contained" color="error" startIcon={<SendIcon />} onClick={handleSubmit}>
          Bildirimi Gönder
        </Button>
      </Box>
    </Box>
  );
}
