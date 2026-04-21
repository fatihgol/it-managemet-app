import { useState } from 'react';
import {
  Box, Card, CardContent, Typography, Chip, Grid, Button, TextField,
  MenuItem, Divider, Paper, IconButton, Tooltip, Alert,
} from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import EditIcon from '@mui/icons-material/Edit';
import SaveIcon from '@mui/icons-material/Save';
import AddCommentIcon from '@mui/icons-material/AddComment';
import BugReportIcon from '@mui/icons-material/BugReport';
import ChangeCircleIcon from '@mui/icons-material/ChangeCircle';
import CodeIcon from '@mui/icons-material/Code';
import { useParams, useNavigate } from 'react-router-dom';
import { useIncidents } from '../../hooks/useIncidents';
import type { IncidentStatus } from '../../types/incident.types';
import { INCIDENT_STATUSES, INCIDENT_STATUS_COLORS, INCIDENT_TYPE_COLORS, PRIORITY_COLORS } from '../../utils/constants';
import RelatedRecords from '../../components/common/RelatedRecords';
import type { RelatedRecord } from '../../components/common/RelatedRecords';

export default function IncidentDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { getIncidentById, updateIncident, updateStatus, addActivity } = useIncidents();
  const record = getIncidentById(id ?? '');

  const [editMode, setEditMode] = useState(false);
  const [resolutionNote, setResolutionNote] = useState('');
  const [rootCause, setRootCause] = useState('');
  const [workaround, setWorkaround] = useState('');
  const [newStatus, setNewStatus] = useState<IncidentStatus>('Yeni');
  const [statusComment, setStatusComment] = useState('');
  const [noteText, setNoteText] = useState('');
  const [noteAuthor, setNoteAuthor] = useState('');

  if (!record) {
    return (
      <Box sx={{ p: 4 }}>
        <Alert severity="error">Kayıt bulunamadı.</Alert>
        <Button startIcon={<ArrowBackIcon />} onClick={() => navigate('/olaylar')} sx={{ mt: 2 }}>
          Listeye Dön
        </Button>
      </Box>
    );
  }

  const relatedRecords: RelatedRecord[] = [
    ...(record.problemId ? [{
      id: record.problemId, no: record.problemNo, title: 'Problem kaydı',
      type: 'problem' as const, status: '', path: `/olaylar/${record.problemId}`,
    }] : []),
    ...(record.changeId ? [{
      id: record.changeId, no: record.changeNo, title: 'Değişiklik talebi',
      type: 'change' as const, status: '', path: `/degisiklik-yonetimi/${record.changeId}`,
    }] : []),
    ...(record.requestId ? [{
      id: record.requestId, no: record.requestNo, title: 'Servis talebi',
      type: 'request' as const, status: '', path: `/talepler/${record.requestId}`,
    }] : []),
    ...(record.sdlcItemId ? [{
      id: record.sdlcItemId, no: record.sdlcItemNo, title: 'SDLC öğesi',
      type: 'sdlc' as const, status: '', path: `/sdlc/${record.sdlcItemId}`,
    }] : []),
    ...record.linkedIncidentIds.map(incId => ({
      id: incId, no: incId, title: 'İlişkili olay',
      type: 'incident' as const, status: '', path: `/olaylar/${incId}`,
    })),
  ];

  const handleSaveResolution = () => {
    updateIncident(record.id, { resolutionNote, rootCause, workaround });
    setEditMode(false);
  };

  const handleStatusUpdate = () => {
    if (newStatus) {
      updateStatus(record.id, newStatus, statusComment, 'Admin');
      setStatusComment('');
    }
  };

  const handleAddNote = () => {
    if (!noteText.trim()) return;
    addActivity(record.id, { type: 'Note', description: noteText, performedBy: noteAuthor || 'Admin' });
    setNoteText('');
    setNoteAuthor('');
  };

  const handleCreateProblem = () => {
    navigate('/olaylar/bildir', { state: { fromIncident: record } });
  };

  const handleCreateChange = () => {
    navigate('/degisiklik-yonetimi', { state: { fromIncidentId: record.id, fromIncidentNo: record.incidentNo } });
  };

  const handleCreateSDLC = () => {
    navigate('/sdlc', { state: { fromIncidentId: record.id, fromIncidentNo: record.incidentNo } });
  };

  return (
    <Box>
      {/* Header */}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 3, flexWrap: 'wrap' }}>
        <IconButton onClick={() => navigate('/olaylar')}>
          <ArrowBackIcon />
        </IconButton>
        <Typography variant="h5" fontWeight={700} color={`${INCIDENT_TYPE_COLORS[record.recordType]}.main`}>
          {record.incidentNo}
        </Typography>
        <Chip label={record.recordType} color={INCIDENT_TYPE_COLORS[record.recordType]} />
        <Chip label={record.priority} color={PRIORITY_COLORS[record.priority]} />
        <Chip label={record.status} color={INCIDENT_STATUS_COLORS[record.status]} />
        <Box sx={{ flex: 1 }} />
        <Chip label={`Aciliyet: ${record.urgency}`} variant="outlined" size="small" />
        <Chip label={`Etki: ${record.impact}`} variant="outlined" size="small" />
      </Box>

      <Grid container spacing={3}>
        {/* Sol kolon */}
        <Grid size={{ xs: 12, md: 8 }}>
          {/* Başlık ve açıklama */}
          <Card sx={{ mb: 2 }}>
            <CardContent>
              <Typography variant="h6" fontWeight={700} gutterBottom>{record.title}</Typography>
              <Divider sx={{ mb: 2 }} />
              <Grid container spacing={1} sx={{ mb: 2 }}>
                {[
                  ['Kategori', record.category],
                  ['Sistem', record.inventoryName || '—'],
                  ['Atanan', record.assignedTo || '—'],
                  ['Departman', record.assignedDepartment || '—'],
                ].map(([label, val]) => (
                  <Grid key={label} size={{ xs: 6, md: 3 }}>
                    <Typography variant="caption" color="text.secondary">{label}</Typography>
                    <Typography variant="body2" fontWeight={600}>{val}</Typography>
                  </Grid>
                ))}
              </Grid>
              {record.description && (
                <>
                  <Typography variant="subtitle2" fontWeight={700} gutterBottom>Açıklama</Typography>
                  <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap' }}>{record.description}</Typography>
                </>
              )}
              {record.hasReproductionSteps && record.reproductionSteps && (
                <>
                  <Typography variant="subtitle2" fontWeight={700} sx={{ mt: 2 }} gutterBottom>İşlem Adımları</Typography>
                  <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap' }}>{record.reproductionSteps}</Typography>
                </>
              )}
            </CardContent>
          </Card>

          {/* Bildiren bilgileri */}
          <Card sx={{ mb: 2 }}>
            <CardContent>
              <Typography variant="subtitle2" fontWeight={700} gutterBottom>Bildiren Bilgileri</Typography>
              <Grid container spacing={1}>
                {[
                  ['Ad', record.reporterName],
                  ['E-posta', record.reporterEmail],
                  ['Telefon', record.reporterPhone],
                  ['Departman', record.reporterDepartment],
                  ['Lokasyon', record.reporterLocation],
                  ['IP', record.reporterIpAddress],
                ].filter(([, v]) => v).map(([label, val]) => (
                  <Grid key={label} size={{ xs: 6, md: 4 }}>
                    <Typography variant="caption" color="text.secondary">{label}</Typography>
                    <Typography variant="body2">{val}</Typography>
                  </Grid>
                ))}
              </Grid>
            </CardContent>
          </Card>

          {/* İlişkili kayıtlar */}
          <Box sx={{ mb: 2 }}>
            <RelatedRecords records={relatedRecords} />
          </Box>

          {/* Çözüm kartı */}
          <Card sx={{ mb: 2 }}>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1 }}>
                <Typography variant="subtitle2" fontWeight={700}>Çözüm & Kök Neden</Typography>
                {!editMode ? (
                  <IconButton size="small" onClick={() => {
                    setResolutionNote(record.resolutionNote);
                    setRootCause(record.rootCause);
                    setWorkaround(record.workaround);
                    setEditMode(true);
                  }}>
                    <EditIcon fontSize="small" />
                  </IconButton>
                ) : (
                  <IconButton size="small" color="primary" onClick={handleSaveResolution}>
                    <SaveIcon fontSize="small" />
                  </IconButton>
                )}
              </Box>
              {!editMode ? (
                <Box>
                  <Typography variant="caption" color="text.secondary">Çözüm Notu</Typography>
                  <Typography variant="body2" sx={{ mb: 1 }}>{record.resolutionNote || '—'}</Typography>
                  <Typography variant="caption" color="text.secondary">Kök Neden</Typography>
                  <Typography variant="body2" sx={{ mb: 1 }}>{record.rootCause || '—'}</Typography>
                  {record.recordType === 'Bilinen Hata' && (
                    <>
                      <Typography variant="caption" color="text.secondary">Geçici Çözüm</Typography>
                      <Typography variant="body2">{record.workaround || '—'}</Typography>
                    </>
                  )}
                </Box>
              ) : (
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                  <TextField fullWidth multiline rows={2} label="Çözüm Notu" value={resolutionNote}
                    onChange={e => setResolutionNote(e.target.value)} />
                  <TextField fullWidth multiline rows={2} label="Kök Neden" value={rootCause}
                    onChange={e => setRootCause(e.target.value)} />
                  {record.recordType === 'Bilinen Hata' && (
                    <TextField fullWidth multiline rows={2} label="Geçici Çözüm" value={workaround}
                      onChange={e => setWorkaround(e.target.value)} />
                  )}
                </Box>
              )}
            </CardContent>
          </Card>

          {/* Not ekleme */}
          <Card>
            <CardContent>
              <Typography variant="subtitle2" fontWeight={700} gutterBottom>Not Ekle</Typography>
              <TextField fullWidth multiline rows={2} label="Not" value={noteText}
                onChange={e => setNoteText(e.target.value)} sx={{ mb: 1 }} />
              <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
                <TextField size="small" label="Kim tarafından" value={noteAuthor}
                  onChange={e => setNoteAuthor(e.target.value)} />
                <Button variant="outlined" startIcon={<AddCommentIcon />} onClick={handleAddNote}>
                  Ekle
                </Button>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* Sağ kolon */}
        <Grid size={{ xs: 12, md: 4 }}>
          {/* Atama */}
          <Card sx={{ mb: 2 }}>
            <CardContent>
              <Typography variant="subtitle2" fontWeight={700} gutterBottom>Atama</Typography>
              <Typography variant="body2"><strong>Kişi:</strong> {record.assignedTo || '—'}</Typography>
              <Typography variant="body2"><strong>Departman:</strong> {record.assignedDepartment || '—'}</Typography>
            </CardContent>
          </Card>

          {/* Durum güncelle */}
          <Card sx={{ mb: 2 }}>
            <CardContent>
              <Typography variant="subtitle2" fontWeight={700} gutterBottom>Durum Güncelle</Typography>
              <TextField select fullWidth size="small" label="Yeni Durum" value={newStatus}
                onChange={e => setNewStatus(e.target.value as IncidentStatus)} sx={{ mb: 1 }}>
                {INCIDENT_STATUSES.map(s => <MenuItem key={s} value={s}>{s}</MenuItem>)}
              </TextField>
              <TextField fullWidth size="small" multiline rows={2} label="Yorum (opsiyonel)"
                value={statusComment} onChange={e => setStatusComment(e.target.value)} sx={{ mb: 1 }} />
              <Button fullWidth variant="contained" onClick={handleStatusUpdate}>Güncelle</Button>
            </CardContent>
          </Card>

          {/* Hızlı aksiyonlar */}
          <Card sx={{ mb: 2 }}>
            <CardContent>
              <Typography variant="subtitle2" fontWeight={700} gutterBottom>Hızlı Aksiyonlar</Typography>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                <Button
                  fullWidth variant="outlined" color="warning" size="small"
                  startIcon={<BugReportIcon />}
                  onClick={handleCreateProblem}
                >
                  Problem Kaydı Oluştur
                </Button>
                <Button
                  fullWidth variant="outlined" color="info" size="small"
                  startIcon={<ChangeCircleIcon />}
                  onClick={handleCreateChange}
                >
                  Değişiklik Talebi Aç
                </Button>
                <Button
                  fullWidth variant="outlined" color="secondary" size="small"
                  startIcon={<CodeIcon />}
                  onClick={handleCreateSDLC}
                >
                  SDLC Bug Raporu Oluştur
                </Button>
              </Box>
            </CardContent>
          </Card>

          {/* Aktivite geçmişi */}
          <Card>
            <CardContent>
              <Typography variant="subtitle2" fontWeight={700} gutterBottom>Aktivite Geçmişi</Typography>
              {record.activityLog.length === 0 ? (
                <Typography variant="body2" color="text.secondary">Henüz aktivite yok</Typography>
              ) : (
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                  {record.activityLog.map(act => (
                    <Paper key={act.id} sx={{ p: 1.5, bgcolor: 'grey.50' }}>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                        <Chip label={act.type === 'StatusChange' ? 'Durum' :
                          act.type === 'Note' ? 'Not' :
                          act.type === 'Assignment' ? 'Atama' : 'Çözüm'
                        } size="small" variant="outlined" />
                        <Typography variant="caption" color="text.secondary">
                          {new Date(act.timestamp).toLocaleString('tr-TR')}
                        </Typography>
                      </Box>
                      <Typography variant="body2">{act.description}</Typography>
                      <Typography variant="caption" color="text.secondary">— {act.performedBy}</Typography>
                    </Paper>
                  ))}
                </Box>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
}

void Tooltip;
