import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Box, Grid, Card, CardContent, Typography, Button, Chip,
  TextField, MenuItem, Alert, Divider, List, ListItem, ListItemText,
} from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import RocketLaunchIcon from '@mui/icons-material/RocketLaunch';
import EditIcon from '@mui/icons-material/Edit';
import AddIcon from '@mui/icons-material/Add';
import { useReleases } from '../../hooks/useReleases';
import { useChangeRequests } from '../../hooks/useChangeRequests';
import { useSDLC } from '../../hooks/useSDLC';
import RelatedRecords from '../../components/common/RelatedRecords';
import type { RelatedRecord } from '../../components/common/RelatedRecords';
import type { ReleaseStatus } from '../../types/release.types';
import { RELEASE_STATUSES, RELEASE_STATUS_COLORS, RELEASE_TYPE_COLORS } from '../../utils/constants';
import ReleaseFormDialog from './components/ReleaseFormDialog';

export default function ReleaseDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { getReleaseById, updateStatus, createChangeFromRelease } = useReleases();
  const { addRequest } = useChangeRequests();
  const { items: sdlcItems } = useSDLC();

  const release = getReleaseById(id ?? '');
  const [editOpen, setEditOpen] = useState(false);
  const [newStatus, setNewStatus] = useState('');
  const [statusComment, setStatusComment] = useState('');

  if (!release) {
    return (
      <Box>
        <Button startIcon={<ArrowBackIcon />} onClick={() => navigate('/surum-yonetimi')}>Geri</Button>
        <Typography sx={{ mt: 2 }}>Sürüm kaydı bulunamadı.</Typography>
      </Box>
    );
  }

  const handleStatusUpdate = () => {
    if (newStatus) {
      updateStatus(release.id, newStatus as ReleaseStatus, statusComment, 'Kullanıcı');
      setNewStatus('');
      setStatusComment('');
    }
  };

  const handleCreateChange = () => {
    const newChange = addRequest({
      baslik: `[Sürüm] ${release.title} v${release.version}`,
      aciklama: release.releaseNotes || release.description,
      degisiklikTipi: release.type === 'Emergency' ? 'Acil' : 'Normal',
      degisiklikKategorisi: 'YazılımİçGeliştirme',
      oncelik: release.type === 'Emergency' || release.type === 'Hotfix' ? 'Yüksek' : 'Orta',
      durum: 'Taslak',
      etkilenenSistemler: release.inventoryId ? [release.inventoryId] : [],
      etkilenenSistemlerAd: release.inventoryName ? [release.inventoryName] : [],
      talepEden: release.releaseManager || '',
      talepEdenDepartman: '',
      itSorumlusu: release.releaseManager || '',
      onayZinciri: [],
      talepTarihi: new Date().toISOString().slice(0, 10),
      planlanenBaslangic: release.plannedDate,
      planlanenBitis: release.plannedDate,
      geriAlmaPlan: release.rollbackPlan,
      testNot: release.testSummary,
      sonuc: '',
      sourceReleaseId: release.id,
      sourceReleaseNo: release.releaseNo,
    });
    createChangeFromRelease(release.id, newChange.id, newChange.changeNo);
    updateStatus(release.id, 'Onay Bekliyor', 'Değişiklik talebi oluşturuldu.', 'Sistem');
  };

  const relatedSdlcItems = (sdlcItems as { id: string; itemNo: string; title: string; status: string }[])
    .filter(i => release.sdlcItemIds.includes(i.id));

  const relatedRecords: RelatedRecord[] = [
    ...(release.changeId ? [{
      id: release.changeId,
      no: release.changeNo,
      title: `Değişiklik Talebi`,
      type: 'change' as const,
      status: '',
      path: `/degisiklik-yonetimi/${release.changeId}`,
    }] : []),
    ...(release.projectId ? [{
      id: release.projectId,
      no: release.projectNo,
      title: `Proje`,
      type: 'project' as const,
      status: '',
      path: `/projeler/${release.projectId}`,
    }] : []),
    ...(release.sourceIncidentIds ?? []).map((incId, idx) => ({
      id: incId,
      no: release.sourceIncidentNos[idx] ?? '',
      title: 'Kaynak Olay',
      type: 'incident' as const,
      status: '',
      path: `/olaylar/${incId}`,
    })),
  ];

  return (
    <Box>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3, flexWrap: 'wrap' }}>
        <Button startIcon={<ArrowBackIcon />} onClick={() => navigate('/surum-yonetimi')}>Sürüm Listesi</Button>
        <RocketLaunchIcon color="primary" />
        <Typography variant="h5" fontWeight={700} color="primary" sx={{ flexGrow: 1 }}>
          {release.releaseNo}
        </Typography>
        <Chip label={`v${release.version}`} color="secondary" />
        <Chip
          label={release.type}
          color={RELEASE_TYPE_COLORS[release.type]}
        />
        <Chip label={release.status} color={RELEASE_STATUS_COLORS[release.status]} />
      </Box>

      <Grid container spacing={3}>
        {/* Sol panel */}
        <Grid size={{ xs: 12, md: 8 }}>
          <Card sx={{ mb: 3 }}>
            <CardContent>
              <Typography variant="h6" fontWeight={700} gutterBottom>{release.title}</Typography>
              {release.description && (
                <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>{release.description}</Typography>
              )}
              <Grid container spacing={1}>
                {release.inventoryName && (
                  <Grid size={{ xs: 6, md: 3 }}>
                    <Typography variant="caption" color="text.secondary">Sistem</Typography>
                    <Typography variant="body2" fontWeight={600}>{release.inventoryName}</Typography>
                  </Grid>
                )}
                {release.releaseManager && (
                  <Grid size={{ xs: 6, md: 3 }}>
                    <Typography variant="caption" color="text.secondary">Sürüm Yöneticisi</Typography>
                    <Typography variant="body2" fontWeight={600}>{release.releaseManager}</Typography>
                  </Grid>
                )}
                {release.plannedDate && (
                  <Grid size={{ xs: 6, md: 3 }}>
                    <Typography variant="caption" color="text.secondary">Planlanan Tarih</Typography>
                    <Typography variant="body2" fontWeight={600}>
                      {new Date(release.plannedDate).toLocaleDateString('tr-TR')}
                    </Typography>
                  </Grid>
                )}
                {release.actualDate && (
                  <Grid size={{ xs: 6, md: 3 }}>
                    <Typography variant="caption" color="text.secondary">Gerçekleşen Tarih</Typography>
                    <Typography variant="body2" fontWeight={600} color="success.main">
                      {new Date(release.actualDate).toLocaleDateString('tr-TR')}
                    </Typography>
                  </Grid>
                )}
              </Grid>
            </CardContent>
          </Card>

          {/* SDLC Kalemleri */}
          <Card sx={{ mb: 3 }}>
            <CardContent>
              <Typography variant="subtitle1" fontWeight={700} gutterBottom>
                SDLC Kalemleri ({relatedSdlcItems.length})
              </Typography>
              {relatedSdlcItems.length === 0 ? (
                <Typography variant="body2" color="text.secondary">Bağlı SDLC kalemi yok</Typography>
              ) : (
                <List dense disablePadding>
                  {relatedSdlcItems.map(item => (
                    <ListItem
                      key={item.id}
                      disablePadding
                      sx={{ cursor: 'pointer', '&:hover': { bgcolor: 'action.hover' }, borderRadius: 1, px: 1, mb: 0.5 }}
                      onClick={() => navigate(`/sdlc/${item.id}`)}
                    >
                      <ListItemText
                        primary={
                          <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
                            <Typography variant="body2" fontWeight={600} color="primary.main">{item.itemNo}</Typography>
                            <Typography variant="body2">{item.title}</Typography>
                          </Box>
                        }
                        secondary={
                          <Chip label={item.status} size="small" variant="outlined" sx={{ mt: 0.3, fontSize: '0.7rem' }} />
                        }
                      />
                    </ListItem>
                  ))}
                </List>
              )}
            </CardContent>
          </Card>

          {/* Test & UAT özeti */}
          {(release.testSummary || release.uatSummary) && (
            <Card sx={{ mb: 3 }}>
              <CardContent>
                <Typography variant="subtitle1" fontWeight={700} gutterBottom>Test / UAT Özeti</Typography>
                {release.testSummary && (
                  <>
                    <Typography variant="subtitle2" color="text.secondary">Test</Typography>
                    <Typography variant="body2" sx={{ mb: 1 }}>{release.testSummary}</Typography>
                  </>
                )}
                {release.uatSummary && (
                  <>
                    <Divider sx={{ my: 1 }} />
                    <Typography variant="subtitle2" color="text.secondary">UAT</Typography>
                    <Typography variant="body2">{release.uatSummary}</Typography>
                  </>
                )}
              </CardContent>
            </Card>
          )}

          {/* Sürüm notları */}
          {release.releaseNotes && (
            <Card sx={{ mb: 3 }}>
              <CardContent>
                <Typography variant="subtitle1" fontWeight={700} gutterBottom>Sürüm Notları</Typography>
                <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap' }}>{release.releaseNotes}</Typography>
              </CardContent>
            </Card>
          )}

          {/* Geri alma planı */}
          {release.rollbackPlan && (
            <Alert severity="warning" sx={{ mb: 3 }}>
              <Typography variant="subtitle2" fontWeight={700} gutterBottom>Geri Alma Planı</Typography>
              <Typography variant="body2">{release.rollbackPlan}</Typography>
            </Alert>
          )}

          {/* İlişkili kayıtlar */}
          <RelatedRecords records={relatedRecords} />
        </Grid>

        {/* Sağ panel */}
        <Grid size={{ xs: 12, md: 4 }}>
          {/* Hızlı aksiyonlar */}
          <Card sx={{ mb: 3 }}>
            <CardContent>
              <Typography variant="subtitle1" fontWeight={700} gutterBottom>Hızlı Aksiyonlar</Typography>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                <Button
                  variant="outlined"
                  startIcon={<EditIcon />}
                  onClick={() => setEditOpen(true)}
                  size="small"
                >
                  Sürümü Düzenle
                </Button>
                {!release.changeId ? (
                  <Button
                    variant="contained"
                    color="primary"
                    startIcon={<AddIcon />}
                    onClick={handleCreateChange}
                    size="small"
                  >
                    Değişiklik Talebi Oluştur
                  </Button>
                ) : (
                  <Button
                    variant="outlined"
                    color="success"
                    onClick={() => navigate(`/degisiklik-yonetimi/${release.changeId}`)}
                    size="small"
                  >
                    Değişiklik Talebi: {release.changeNo}
                  </Button>
                )}
              </Box>
            </CardContent>
          </Card>

          {/* Durum güncelle */}
          <Card sx={{ mb: 3 }}>
            <CardContent>
              <Typography variant="subtitle1" fontWeight={700} gutterBottom>Durum Güncelle</Typography>
              <TextField select fullWidth size="small" label="Yeni Durum" value={newStatus}
                onChange={e => setNewStatus(e.target.value)} sx={{ mb: 1 }}>
                {RELEASE_STATUSES.map(s => <MenuItem key={s} value={s}>{s}</MenuItem>)}
              </TextField>
              <TextField fullWidth size="small" multiline rows={2} label="Yorum"
                value={statusComment} onChange={e => setStatusComment(e.target.value)} sx={{ mb: 1 }} />
              <Button variant="contained" size="small" fullWidth onClick={handleStatusUpdate} disabled={!newStatus}>
                Güncelle
              </Button>
            </CardContent>
          </Card>

          {/* Aktivite */}
          {(release.activityLog ?? []).length > 0 && (
            <Card>
              <CardContent>
                <Typography variant="subtitle1" fontWeight={700} gutterBottom>Aktivite</Typography>
                {[...(release.activityLog ?? [])].reverse().slice(0, 10).map(a => (
                  <Box key={a.id} sx={{ mb: 1, pb: 1, borderBottom: '1px solid', borderColor: 'divider' }}>
                    <Typography variant="caption" color="text.secondary">
                      {new Date(a.timestamp).toLocaleString('tr-TR')} — {a.performedBy}
                    </Typography>
                    <Typography variant="body2">{a.description}</Typography>
                  </Box>
                ))}
              </CardContent>
            </Card>
          )}
        </Grid>
      </Grid>

      <ReleaseFormDialog open={editOpen} onClose={() => setEditOpen(false)} initialData={release} />
    </Box>
  );
}
