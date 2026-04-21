import { useState } from 'react';
import {
  Box, Card, CardContent, Typography, Chip, Grid, Button, TextField,
  MenuItem, Divider, Paper, IconButton, Alert,
} from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import AddCommentIcon from '@mui/icons-material/AddComment';
import ChangeCircleIcon from '@mui/icons-material/ChangeCircle';
import AccountTreeIcon from '@mui/icons-material/AccountTree';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import CancelIcon from '@mui/icons-material/Cancel';
import { useParams, useNavigate } from 'react-router-dom';
import { useRequests } from '../../hooks/useRequests';
import type { RequestStatus } from '../../types/request.types';
import { REQUEST_STATUSES, REQUEST_STATUS_COLORS, REQUEST_PRIORITY_COLORS } from '../../utils/constants';
import RelatedRecords from '../../components/common/RelatedRecords';
import type { RelatedRecord } from '../../components/common/RelatedRecords';

export default function RequestDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { getRequestById, updateRequest, updateStatus, addActivity } = useRequests();
  const req = getRequestById(id ?? '');

  const [newStatus, setNewStatus] = useState<RequestStatus>('Yeni');
  const [statusComment, setStatusComment] = useState('');
  const [noteText, setNoteText] = useState('');
  const [noteAuthor, setNoteAuthor] = useState('');

  if (!req) {
    return (
      <Box sx={{ p: 4 }}>
        <Alert severity="error">Talep bulunamadı.</Alert>
        <Button startIcon={<ArrowBackIcon />} onClick={() => navigate('/talepler')} sx={{ mt: 2 }}>
          Listeye Dön
        </Button>
      </Box>
    );
  }

  const isSlaBreached = req.slaDeadline && new Date(req.slaDeadline) < new Date();

  const relatedRecords: RelatedRecord[] = [
    ...(req.changeId ? [{
      id: req.changeId, no: req.changeNo, title: 'Değişiklik talebi',
      type: 'change' as const, status: '', path: `/degisiklik-yonetimi/${req.changeId}`,
    }] : []),
    ...(req.projectId ? [{
      id: req.projectId, no: req.projectNo, title: 'Proje',
      type: 'project' as const, status: '', path: `/projeler/${req.projectId}`,
    }] : []),
    ...(req.incidentId ? [{
      id: req.incidentId, no: req.incidentNo, title: 'İlişkili olay',
      type: 'incident' as const, status: '', path: `/olaylar/${req.incidentId}`,
    }] : []),
  ];

  const handleStatusUpdate = () => {
    if (newStatus) {
      updateStatus(req.id, newStatus, statusComment, 'Admin');
      setStatusComment('');
    }
  };

  const handleAddNote = () => {
    if (!noteText.trim()) return;
    addActivity(req.id, { type: 'Note', description: noteText, performedBy: noteAuthor || 'Admin' });
    setNoteText('');
    setNoteAuthor('');
  };

  const handleApprove = () => {
    updateRequest(req.id, {
      status: 'Onaylandı',
      approvedBy: 'Admin',
      approvedAt: new Date().toISOString(),
    });
    addActivity(req.id, { type: 'Approval', description: 'Talep onaylandı.', performedBy: 'Admin' });
  };

  const handleReject = () => {
    updateRequest(req.id, { status: 'Reddedildi' });
    addActivity(req.id, { type: 'Approval', description: 'Talep reddedildi.', performedBy: 'Admin' });
  };

  return (
    <Box>
      {/* Header */}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 3, flexWrap: 'wrap' }}>
        <IconButton onClick={() => navigate('/talepler')}>
          <ArrowBackIcon />
        </IconButton>
        <Typography variant="h5" fontWeight={700} color="primary.main">{req.requestNo}</Typography>
        <Chip label={req.categoryName} variant="outlined" />
        {req.subCategoryName && <Chip label={req.subCategoryName} size="small" />}
        <Chip label={req.priority} color={REQUEST_PRIORITY_COLORS[req.priority]} />
        <Chip label={req.status} color={REQUEST_STATUS_COLORS[req.status]} />
        {req.requiresApproval && <Chip label="Onay Gerekli" color="warning" size="small" />}
        {isSlaBreached && <Chip label="SLA Aşıldı!" color="error" size="small" />}
      </Box>

      <Grid container spacing={3}>
        {/* Sol kolon */}
        <Grid size={{ xs: 12, md: 8 }}>
          <Card sx={{ mb: 2 }}>
            <CardContent>
              <Typography variant="h6" fontWeight={700} gutterBottom>{req.title}</Typography>
              <Divider sx={{ mb: 2 }} />
              <Grid container spacing={1} sx={{ mb: 2 }}>
                {[
                  ['Talep Eden', req.requesterName],
                  ['Departman', req.requesterDepartment],
                  ['E-posta', req.requesterEmail],
                  ['Sistem', req.inventoryName || '—'],
                  ['Atanan', req.assignedTo || '—'],
                  ['Atanan Dep.', req.assignedDepartment || '—'],
                ].map(([label, val]) => (
                  <Grid key={label} size={{ xs: 6, md: 4 }}>
                    <Typography variant="caption" color="text.secondary">{label}</Typography>
                    <Typography variant="body2" fontWeight={600}>{val}</Typography>
                  </Grid>
                ))}
              </Grid>
              {req.description && (
                <>
                  <Typography variant="subtitle2" fontWeight={700} gutterBottom>Açıklama</Typography>
                  <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap', mb: 2 }}>{req.description}</Typography>
                </>
              )}
              {req.justification && (
                <>
                  <Typography variant="subtitle2" fontWeight={700} gutterBottom>Gerekçe</Typography>
                  <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap' }}>{req.justification}</Typography>
                </>
              )}
            </CardContent>
          </Card>

          <Box sx={{ mb: 2 }}>
            <RelatedRecords records={relatedRecords} />
          </Box>

          {/* Not ekleme */}
          <Card>
            <CardContent>
              <Typography variant="subtitle2" fontWeight={700} gutterBottom>Not Ekle</Typography>
              <TextField fullWidth multiline rows={2} label="Not" value={noteText}
                onChange={e => setNoteText(e.target.value)} sx={{ mb: 1 }} />
              <Box sx={{ display: 'flex', gap: 1 }}>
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
          {/* SLA */}
          {req.slaDeadline && (
            <Card sx={{ mb: 2, border: isSlaBreached ? '2px solid' : undefined, borderColor: 'error.main' }}>
              <CardContent>
                <Typography variant="subtitle2" fontWeight={700} gutterBottom>SLA Bilgisi</Typography>
                <Typography variant="body2" color={isSlaBreached ? 'error.main' : 'text.primary'}>
                  Son Tarih: {new Date(req.slaDeadline).toLocaleString('tr-TR')}
                </Typography>
                {isSlaBreached && (
                  <Chip label="SLA AŞILDI" color="error" size="small" sx={{ mt: 1 }} />
                )}
              </CardContent>
            </Card>
          )}

          {/* Onay kartı */}
          {req.requiresApproval && req.status === 'Onay Bekliyor' && (
            <Card sx={{ mb: 2 }}>
              <CardContent>
                <Typography variant="subtitle2" fontWeight={700} gutterBottom>Onay / Red</Typography>
                <Box sx={{ display: 'flex', gap: 1 }}>
                  <Button fullWidth variant="contained" color="success" size="small"
                    startIcon={<CheckCircleIcon />} onClick={handleApprove}>
                    Onayla
                  </Button>
                  <Button fullWidth variant="outlined" color="error" size="small"
                    startIcon={<CancelIcon />} onClick={handleReject}>
                    Reddet
                  </Button>
                </Box>
              </CardContent>
            </Card>
          )}

          {/* Durum güncelle */}
          <Card sx={{ mb: 2 }}>
            <CardContent>
              <Typography variant="subtitle2" fontWeight={700} gutterBottom>Durum Güncelle</Typography>
              <TextField select fullWidth size="small" label="Yeni Durum" value={newStatus}
                onChange={e => setNewStatus(e.target.value as RequestStatus)} sx={{ mb: 1 }}>
                {REQUEST_STATUSES.map(s => <MenuItem key={s} value={s}>{s}</MenuItem>)}
              </TextField>
              <TextField fullWidth size="small" multiline rows={2} label="Yorum"
                value={statusComment} onChange={e => setStatusComment(e.target.value)} sx={{ mb: 1 }} />
              <Button fullWidth variant="contained" onClick={handleStatusUpdate}>Güncelle</Button>
            </CardContent>
          </Card>

          {/* Hızlı aksiyonlar */}
          <Card sx={{ mb: 2 }}>
            <CardContent>
              <Typography variant="subtitle2" fontWeight={700} gutterBottom>Hızlı Aksiyonlar</Typography>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                <Button fullWidth variant="outlined" color="info" size="small"
                  startIcon={<ChangeCircleIcon />}
                  onClick={() => navigate('/degisiklik-yonetimi', {
                    state: { fromRequestId: req.id, fromRequestNo: req.requestNo },
                  })}>
                  Değişiklik Talebi Oluştur
                </Button>
                <Button fullWidth variant="outlined" color="success" size="small"
                  startIcon={<AccountTreeIcon />}
                  onClick={() => navigate('/projeler', {
                    state: { fromRequestId: req.id, fromRequestNo: req.requestNo },
                  })}>
                  Projeye Dönüştür
                </Button>
              </Box>
            </CardContent>
          </Card>

          {/* Aktivite */}
          <Card>
            <CardContent>
              <Typography variant="subtitle2" fontWeight={700} gutterBottom>Aktivite Geçmişi</Typography>
              {req.activityLog.length === 0 ? (
                <Typography variant="body2" color="text.secondary">Henüz aktivite yok</Typography>
              ) : (
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                  {req.activityLog.map(act => (
                    <Paper key={act.id} sx={{ p: 1.5, bgcolor: 'grey.50' }}>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                        <Chip label={act.type === 'StatusChange' ? 'Durum' :
                          act.type === 'Note' ? 'Not' :
                          act.type === 'Approval' ? 'Onay' : 'Atama'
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
