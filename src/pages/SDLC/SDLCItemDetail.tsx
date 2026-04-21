import { useState } from 'react';
import {
  Box, Card, CardContent, Typography, Chip, Grid, Button, Divider,
  IconButton, Alert, TextField, MenuItem,
} from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import EditIcon from '@mui/icons-material/Edit';
import SaveIcon from '@mui/icons-material/Save';
import CancelIcon from '@mui/icons-material/Cancel';
import ChangeCircleIcon from '@mui/icons-material/ChangeCircle';
import BugReportIcon from '@mui/icons-material/BugReport';
import { useParams, useNavigate } from 'react-router-dom';
import { useSDLC } from '../../hooks/useSDLC';
import {
  SDLC_PHASE_LABELS, SDLC_ITEM_TYPE_LABELS, SDLC_STATUSES, SDLC_STATUS_COLORS,
} from '../../utils/constants';
import type { SDLCItemStatus, SDLCPhase } from '../../types/sdlc.types';
import RelatedRecords from '../../components/common/RelatedRecords';
import type { RelatedRecord } from '../../components/common/RelatedRecords';
import SDLCFormDialog from './components/SDLCFormDialog';

const PHASE_COLORS: Record<SDLCPhase, string> = {
  Requirements: '#1976d2',
  Design: '#7b1fa2',
  Development: '#388e3c',
  Testing: '#f57c00',
  Deployment: '#d32f2f',
  Maintenance: '#455a64',
};

export default function SDLCItemDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { getItemById, updateItem } = useSDLC();
  const item = getItemById(id ?? '');
  const [editOpen, setEditOpen] = useState(false);
  const [editingReview, setEditingReview] = useState(false);
  const [reviewNote, setReviewNote] = useState('');
  const [statusValue, setStatusValue] = useState('');

  if (!item) {
    return (
      <Box sx={{ p: 4 }}>
        <Alert severity="error">SDLC kaydı bulunamadı.</Alert>
        <Button startIcon={<ArrowBackIcon />} onClick={() => navigate('/sdlc')} sx={{ mt: 2 }}>
          Listeye Dön
        </Button>
      </Box>
    );
  }

  const relatedRecords: RelatedRecord[] = [
    ...(item.incidentId ? [{
      id: item.incidentId, no: item.incidentNo, title: 'Kaynak Olay',
      type: 'incident' as const, status: '', path: `/olaylar/${item.incidentId}`,
    }] : []),
    ...(item.changeId ? [{
      id: item.changeId, no: item.changeNo, title: 'İlişkili Değişiklik',
      type: 'change' as const, status: '', path: `/degisiklik-yonetimi/${item.changeId}`,
    }] : []),
    ...(item.projectId ? [{
      id: item.projectId, no: item.projectName, title: 'Proje',
      type: 'project' as const, status: '', path: `/projeler/${item.projectId}`,
    }] : []),
  ];

  const handleStatusUpdate = () => {
    if (statusValue) {
      updateItem(item.id, { status: statusValue as SDLCItemStatus });
      setStatusValue('');
    }
  };

  const handleReviewSave = () => {
    updateItem(item.id, { reviewNote });
    setEditingReview(false);
  };

  const isBugReport = item.type === 'BugReport';
  const isTestItem = item.type === 'TestCase' || item.type === 'TestReport';
  const isDeploymentPlan = item.type === 'DeploymentPlan';

  const phaseColor = PHASE_COLORS[item.phase];

  return (
    <Box>
      {/* Header */}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 3, flexWrap: 'wrap' }}>
        <IconButton onClick={() => navigate('/sdlc')}>
          <ArrowBackIcon />
        </IconButton>
        <Typography variant="h5" fontWeight={700} sx={{ color: phaseColor }}>
          {item.itemNo}
        </Typography>
        <Chip
          label={`${SDLC_PHASE_LABELS[item.phase]}`}
          size="small"
          sx={{ bgcolor: phaseColor + '22', color: phaseColor, fontWeight: 600 }}
        />
        <Chip label={SDLC_ITEM_TYPE_LABELS[item.type]} size="small" variant="outlined" />
        <Chip
          label={item.status}
          color={SDLC_STATUS_COLORS[item.status as SDLCItemStatus]}
          size="small"
        />
        <Box sx={{ flex: 1 }} />
        <Button startIcon={<EditIcon />} variant="outlined" onClick={() => setEditOpen(true)}>
          Düzenle
        </Button>
        {isDeploymentPlan && (
          <Button
            startIcon={<ChangeCircleIcon />}
            variant="outlined" color="info"
            onClick={() => navigate('/degisiklik-yonetimi', {
              state: { fromSDLCId: item.id, fromSDLCNo: item.itemNo },
            })}
          >
            Değişiklik Talebi Oluştur
          </Button>
        )}
        {isBugReport && !item.incidentId && (
          <Button
            startIcon={<BugReportIcon />}
            variant="outlined" color="error"
            onClick={() => navigate('/olaylar', {
              state: { fromSDLCId: item.id, fromSDLCNo: item.itemNo },
            })}
          >
            Olaya Bağla
          </Button>
        )}
      </Box>

      <Typography variant="h6" fontWeight={700} gutterBottom>{item.title}</Typography>

      <Grid container spacing={3}>
        {/* Left column */}
        <Grid size={{ xs: 12, md: 8 }}>
          {/* Main Details */}
          <Card sx={{ mb: 2 }}>
            <CardContent>
              <Typography variant="subtitle2" fontWeight={700} gutterBottom>Kayıt Bilgileri</Typography>
              <Grid container spacing={1}>
                {[
                  ['Yazar', item.author || '—'],
                  ['İnceleyici', item.reviewer || '—'],
                  ['Onaylayan', item.approver || '—'],
                  ['Versiyon', item.version || '1.0'],
                  ['Öncelik', item.priority],
                  ['Oluşturma', new Date(item.createdAt).toLocaleDateString('tr-TR')],
                  ...(item.projectName ? [['Proje', item.projectName]] : []),
                  ...(item.inventoryName ? [['Sistem', item.inventoryName]] : []),
                ].map(([label, val]) => (
                  <Grid key={label} size={{ xs: 6, md: 4 }}>
                    <Typography variant="caption" color="text.secondary">{label}</Typography>
                    <Typography variant="body2" fontWeight={600}>{val}</Typography>
                  </Grid>
                ))}
              </Grid>
              {item.description && (
                <>
                  <Divider sx={{ my: 2 }} />
                  <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap' }}>{item.description}</Typography>
                </>
              )}
            </CardContent>
          </Card>

          {/* Test fields */}
          {isTestItem && (item.testSteps || item.expectedResult || item.actualResult || item.testResult) && (
            <Card sx={{ mb: 2 }}>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 1 }}>
                  <Typography variant="subtitle2" fontWeight={700}>Test Detayları</Typography>
                  {item.testResult && (
                    <Chip
                      label={item.testResult}
                      color={item.testResult === 'Geçti' ? 'success' : item.testResult === 'Başarısız' ? 'error' : 'warning'}
                      size="small"
                    />
                  )}
                </Box>
                {item.testSteps && (
                  <>
                    <Typography variant="caption" color="text.secondary" fontWeight={600}>Test Adımları</Typography>
                    <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap', mb: 1 }}>{item.testSteps}</Typography>
                  </>
                )}
                {item.expectedResult && (
                  <>
                    <Typography variant="caption" color="text.secondary" fontWeight={600}>Beklenen Sonuç</Typography>
                    <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap', mb: 1 }}>{item.expectedResult}</Typography>
                  </>
                )}
                {item.actualResult && (
                  <>
                    <Typography variant="caption" color="text.secondary" fontWeight={600}>Gerçekleşen Sonuç</Typography>
                    <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap' }}>{item.actualResult}</Typography>
                  </>
                )}
              </CardContent>
            </Card>
          )}

          {/* Bug report fields */}
          {isBugReport && (
            <Card sx={{ mb: 2 }}>
              <CardContent>
                <Typography variant="subtitle2" fontWeight={700} gutterBottom>Hata Raporu Detayları</Typography>
                <Grid container spacing={1}>
                  {item.severity && (
                    <Grid size={{ xs: 6 }}>
                      <Typography variant="caption" color="text.secondary">Önem Derecesi</Typography>
                      <Box>
                        <Chip
                          label={item.severity}
                          size="small"
                          color={item.severity === 'Kritik' ? 'error' : item.severity === 'Majör' ? 'warning' : 'default'}
                        />
                      </Box>
                    </Grid>
                  )}
                  {item.environment && (
                    <Grid size={{ xs: 6 }}>
                      <Typography variant="caption" color="text.secondary">Ortam</Typography>
                      <Typography variant="body2" fontWeight={600}>{item.environment}</Typography>
                    </Grid>
                  )}
                </Grid>
                {item.testSteps && (
                  <Box sx={{ mt: 1 }}>
                    <Typography variant="caption" color="text.secondary" fontWeight={600}>Yeniden Üretim Adımları</Typography>
                    <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap' }}>{item.testSteps}</Typography>
                  </Box>
                )}
              </CardContent>
            </Card>
          )}

          {/* Review Note */}
          <Card sx={{ mb: 2 }}>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1 }}>
                <Typography variant="subtitle2" fontWeight={700}>İnceleme Notu</Typography>
                {!editingReview ? (
                  <IconButton size="small" onClick={() => { setReviewNote(item.reviewNote); setEditingReview(true); }}>
                    <EditIcon fontSize="small" />
                  </IconButton>
                ) : (
                  <Box sx={{ display: 'flex', gap: 0.5 }}>
                    <IconButton size="small" color="primary" onClick={handleReviewSave}>
                      <SaveIcon fontSize="small" />
                    </IconButton>
                    <IconButton size="small" onClick={() => setEditingReview(false)}>
                      <CancelIcon fontSize="small" />
                    </IconButton>
                  </Box>
                )}
              </Box>
              {editingReview ? (
                <TextField fullWidth multiline rows={3} value={reviewNote}
                  onChange={e => setReviewNote(e.target.value)} size="small" />
              ) : (
                <Typography variant="body2" color={item.reviewNote ? 'text.primary' : 'text.secondary'}
                  sx={{ whiteSpace: 'pre-wrap' }}>
                  {item.reviewNote || 'İnceleme notu yok'}
                </Typography>
              )}
              {item.approvalDate && (
                <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block' }}>
                  Onaylandı: {new Date(item.approvalDate).toLocaleDateString('tr-TR')}
                </Typography>
              )}
              {item.rejectionReason && (
                <Alert severity="error" sx={{ mt: 1 }}>
                  Red Nedeni: {item.rejectionReason}
                </Alert>
              )}
            </CardContent>
          </Card>

          {/* Related Records */}
          <RelatedRecords records={relatedRecords} />
        </Grid>

        {/* Right column */}
        <Grid size={{ xs: 12, md: 4 }}>
          {/* Status Update */}
          <Card sx={{ mb: 2 }}>
            <CardContent>
              <Typography variant="subtitle2" fontWeight={700} gutterBottom>Durum Güncelle</Typography>
              <TextField select fullWidth size="small" label="Yeni Durum" value={statusValue}
                onChange={e => setStatusValue(e.target.value)} sx={{ mb: 1 }}>
                {SDLC_STATUSES.filter(s => s !== item.status).map(s => (
                  <MenuItem key={s} value={s}>{s}</MenuItem>
                ))}
              </TextField>
              <Button fullWidth variant="contained" size="small"
                disabled={!statusValue} onClick={handleStatusUpdate}>
                Güncelle
              </Button>
            </CardContent>
          </Card>

          {/* Quick Actions */}
          <Card sx={{ mb: 2 }}>
            <CardContent>
              <Typography variant="subtitle2" fontWeight={700} gutterBottom>Hızlı Aksiyonlar</Typography>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                {isDeploymentPlan && (
                  <Button
                    fullWidth variant="outlined" color="info" size="small"
                    startIcon={<ChangeCircleIcon />}
                    onClick={() => navigate('/degisiklik-yonetimi', {
                      state: { fromSDLCId: item.id, fromSDLCNo: item.itemNo },
                    })}
                  >
                    Değişiklik Talebi Oluştur
                  </Button>
                )}
                {isBugReport && (
                  <Button
                    fullWidth variant="outlined" color="error" size="small"
                    startIcon={<BugReportIcon />}
                    onClick={() => navigate('/olaylar', {
                      state: { fromSDLCId: item.id, fromSDLCNo: item.itemNo },
                    })}
                  >
                    Olay Kaydı Oluştur
                  </Button>
                )}
                {item.projectId && (
                  <Button
                    fullWidth variant="outlined" size="small"
                    onClick={() => navigate(`/projeler/${item.projectId}`)}
                  >
                    Projeye Git
                  </Button>
                )}
              </Box>
            </CardContent>
          </Card>

          {/* Metadata */}
          <Card>
            <CardContent>
              <Typography variant="subtitle2" fontWeight={700} gutterBottom>Zaman Bilgisi</Typography>
              <Typography variant="caption" color="text.secondary">Oluşturulma</Typography>
              <Typography variant="body2" fontWeight={600} gutterBottom>
                {new Date(item.createdAt).toLocaleString('tr-TR')}
              </Typography>
              <Typography variant="caption" color="text.secondary">Son Güncelleme</Typography>
              <Typography variant="body2" fontWeight={600}>
                {new Date(item.updatedAt).toLocaleString('tr-TR')}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <SDLCFormDialog
        open={editOpen}
        onClose={() => setEditOpen(false)}
        initialData={item}
      />
    </Box>
  );
}
