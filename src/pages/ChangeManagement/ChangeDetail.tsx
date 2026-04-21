import { useParams, useNavigate } from 'react-router-dom';
import {
  Box,
  Grid,
  Card,
  CardContent,
  Typography,
  Button,
  Chip,
  Stepper,
  Step,
  StepLabel,
  StepContent,
  MenuItem,
  TextField,
  Alert,
} from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import { useState } from 'react';
import { useChangeRequests } from '../../hooks/useChangeRequests';
import { ChangeStatusChip, PriorityChip } from '../../components/common/StatusChip';
import type { ChangeStatus } from '../../types/common.types';
import { formatDate } from '../../utils/dateUtils';
import { CHANGE_STATUSES, CHANGE_CATEGORY_LABELS, CHANGE_CATEGORY_COLORS } from '../../utils/constants';

export default function ChangeDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { getRequestById, updateStatus } = useChangeRequests();
  const request = getRequestById(id ?? '');
  const [newStatus, setNewStatus] = useState('');
  const [yorum, setYorum] = useState('');

  if (!request) {
    return (
      <Box>
        <Button startIcon={<ArrowBackIcon />} onClick={() => navigate('/degisiklik-yonetimi')}>Geri</Button>
        <Typography sx={{ mt: 2 }}>Talep bulunamadı.</Typography>
      </Box>
    );
  }

  const handleStatusUpdate = () => {
    if (newStatus) {
      updateStatus(request.id, newStatus as ChangeStatus, yorum);
      setNewStatus('');
      setYorum('');
    }
  };

  const approvalStepStatus = (durum: string) => {
    if (durum === 'Onaylandı') return 'completed';
    if (durum === 'Reddedildi') return 'error';
    return 'active';
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3, flexWrap: 'wrap' }}>
        <Button startIcon={<ArrowBackIcon />} onClick={() => navigate('/degisiklik-yonetimi')}>Değişiklik Listesi</Button>
        <Typography variant="h5" fontWeight={700} color="primary" sx={{ flexGrow: 1 }}>
          {request.changeNo}
        </Typography>
        <PriorityChip priority={request.oncelik} size="medium" />
        <ChangeStatusChip status={request.durum} size="medium" />
      </Box>

      <Grid container spacing={3}>
        <Grid size={{ xs: 12, md: 8 }}>
          <Card sx={{ mb: 3 }}>
            <CardContent>
              <Typography variant="h6" fontWeight={700} gutterBottom>{request.baslik}</Typography>
              <Typography variant="body1" color="text.secondary" sx={{ mb: 2 }}>{request.aciklama}</Typography>
              <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mb: 2 }}>
                <Chip label={`Model: ${request.degisiklikTipi}`} variant="outlined" />
                {request.degisiklikKategorisi && (
                  <Chip
                    label={CHANGE_CATEGORY_LABELS[request.degisiklikKategorisi]}
                    color={CHANGE_CATEGORY_COLORS[request.degisiklikKategorisi]}
                    size="small"
                  />
                )}
                {request.etkilenenSistemlerAd.map((s) => (
                  <Chip key={s} label={s} color="primary" variant="outlined" size="small" />
                ))}
              </Box>
              {/* Kaynak bağlantılar */}
              {(request.sourceIncidentNo || request.sourceRequestNo || request.projectNo ||
                request.sdlcItemNo || request.sourceReleaseNo || request.sourceFindingNo) && (
                <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mb: 2, alignItems: 'center' }}>
                  <Typography variant="caption" color="text.secondary">Kaynak:</Typography>
                  {request.sourceIncidentNo && (
                    <Chip label={request.sourceIncidentNo} size="small" color="error" variant="outlined"
                      sx={{ cursor: 'pointer' }}
                      onClick={() => navigate(`/olaylar/${request.sourceIncidentId}`)} />
                  )}
                  {request.sourceRequestNo && (
                    <Chip label={request.sourceRequestNo} size="small" color="primary" variant="outlined"
                      sx={{ cursor: 'pointer' }}
                      onClick={() => navigate(`/talepler/${request.sourceRequestId}`)} />
                  )}
                  {request.projectNo && (
                    <Chip label={request.projectNo} size="small" color="success" variant="outlined"
                      sx={{ cursor: 'pointer' }}
                      onClick={() => navigate(`/projeler/${request.projectId}`)} />
                  )}
                  {request.sdlcItemNo && (
                    <Chip label={request.sdlcItemNo} size="small" variant="outlined"
                      sx={{ cursor: 'pointer' }}
                      onClick={() => navigate(`/sdlc/${request.sdlcItemId}`)} />
                  )}
                  {request.sourceReleaseNo && (
                    <Chip label={request.sourceReleaseNo} size="small" color="secondary" variant="outlined"
                      sx={{ cursor: 'pointer' }}
                      onClick={() => navigate(`/surum-yonetimi/${request.sourceReleaseId}`)} />
                  )}
                  {request.sourceFindingNo && (
                    <Chip label={request.sourceFindingNo} size="small" color="warning" variant="outlined"
                      sx={{ cursor: 'pointer' }}
                      onClick={() => navigate(`/bulgular/${request.sourceFindingId}`)} />
                  )}
                </Box>
              )}
              <Grid container spacing={1}>
                <Grid size={{ xs: 6, md: 4 }}>
                  <Typography variant="caption" color="text.secondary">Talep Eden</Typography>
                  <Typography variant="body2" fontWeight={600}>{request.talepEden}</Typography>
                </Grid>
                <Grid size={{ xs: 6, md: 4 }}>
                  <Typography variant="caption" color="text.secondary">Departman</Typography>
                  <Typography variant="body2" fontWeight={600}>{request.talepEdenDepartman}</Typography>
                </Grid>
                <Grid size={{ xs: 6, md: 4 }}>
                  <Typography variant="caption" color="text.secondary">IT Sorumlusu</Typography>
                  <Typography variant="body2" fontWeight={600}>{request.itSorumlusu}</Typography>
                </Grid>
                <Grid size={{ xs: 6, md: 4 }}>
                  <Typography variant="caption" color="text.secondary">Talep Tarihi</Typography>
                  <Typography variant="body2" fontWeight={600}>{formatDate(request.talepTarihi)}</Typography>
                </Grid>
                {request.planlanenBaslangic && (
                  <Grid size={{ xs: 6, md: 4 }}>
                    <Typography variant="caption" color="text.secondary">Planlanan Başlangıç</Typography>
                    <Typography variant="body2" fontWeight={600}>{formatDate(request.planlanenBaslangic)}</Typography>
                  </Grid>
                )}
                {request.planlanenBitis && (
                  <Grid size={{ xs: 6, md: 4 }}>
                    <Typography variant="caption" color="text.secondary">Planlanan Bitiş</Typography>
                    <Typography variant="body2" fontWeight={600}>{formatDate(request.planlanenBitis)}</Typography>
                  </Grid>
                )}
              </Grid>
            </CardContent>
          </Card>

          {request.geriAlmaPlan && (
            <Card sx={{ mb: 3 }}>
              <CardContent>
                <Typography variant="subtitle1" fontWeight={700} gutterBottom>Geri Alma Planı</Typography>
                <Typography variant="body2">{request.geriAlmaPlan}</Typography>
              </CardContent>
            </Card>
          )}

          {request.sonuc && (
            <Alert severity={request.durum === 'Tamamlandı' ? 'success' : request.durum === 'Reddedildi' ? 'error' : 'info'}
              sx={{ mb: 3 }}>
              <Typography variant="subtitle2" fontWeight={700}>Sonuç / Yorum</Typography>
              {request.sonuc}
            </Alert>
          )}

          {/* Status update */}
          <Card>
            <CardContent>
              <Typography variant="subtitle1" fontWeight={700} gutterBottom>Durum Güncelle</Typography>
              <Grid container spacing={2}>
                <Grid size={{ xs: 12, md: 6 }}>
                  <TextField select fullWidth size="small" label="Yeni Durum" value={newStatus}
                    onChange={(e) => setNewStatus(e.target.value)}>
                    {CHANGE_STATUSES.map((s) => <MenuItem key={s} value={s}>{s}</MenuItem>)}
                  </TextField>
                </Grid>
                <Grid size={{ xs: 12 }}>
                  <TextField fullWidth size="small" multiline rows={2} label="Yorum (isteğe bağlı)"
                    value={yorum} onChange={(e) => setYorum(e.target.value)} />
                </Grid>
                <Grid size={{ xs: 12 }}>
                  <Button variant="contained" onClick={handleStatusUpdate} disabled={!newStatus}>
                    Durumu Güncelle
                  </Button>
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        </Grid>

        <Grid size={{ xs: 12, md: 4 }}>
          <Card>
            <CardContent>
              <Typography variant="h6" fontWeight={700} gutterBottom>Onay Zinciri</Typography>
              <Stepper orientation="vertical" nonLinear>
                {request.onayZinciri.map((step, idx) => {
                  const status = approvalStepStatus(step.durum);
                  return (
                    <Step key={idx} active completed={status === 'completed'}>
                      <StepLabel
                        error={status === 'error'}
                        optional={
                          <Box>
                            {step.onaylayan && (
                              <Typography variant="caption" display="block">{step.onaylayan}</Typography>
                            )}
                            {step.tarih && (
                              <Typography variant="caption" display="block" color="text.secondary">
                                {formatDate(step.tarih)}
                              </Typography>
                            )}
                          </Box>
                        }
                      >
                        <Typography variant="body2" fontWeight={600}>{step.adim}</Typography>
                        <Chip
                          label={step.durum}
                          size="small"
                          color={step.durum === 'Onaylandı' ? 'success' : step.durum === 'Reddedildi' ? 'error' : 'default'}
                          sx={{ ml: 1 }}
                        />
                      </StepLabel>
                      {step.yorum && (
                        <StepContent>
                          <Typography variant="caption" color="text.secondary">{step.yorum}</Typography>
                        </StepContent>
                      )}
                    </Step>
                  );
                })}
              </Stepper>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
}
