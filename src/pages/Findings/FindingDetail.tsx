import { useState } from 'react';
import {
  Box, Card, CardContent, Typography, Chip, Grid, Button, Divider,
  IconButton, Alert, TextField, MenuItem, LinearProgress,
} from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import EditIcon from '@mui/icons-material/Edit';
import SaveIcon from '@mui/icons-material/Save';
import CancelIcon from '@mui/icons-material/Cancel';
import ChangeCircleIcon from '@mui/icons-material/ChangeCircle';
import BugReportIcon from '@mui/icons-material/BugReport';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import AddCommentIcon from '@mui/icons-material/AddComment';
import { useParams, useNavigate } from 'react-router-dom';
import { useFindings, isOverdue } from '../../hooks/useFindings';
import {
  FINDING_TYPE_LABELS, FINDING_SEVERITY_COLORS, FINDING_STATUS_COLORS, FINDING_STATUSES,
} from '../../utils/constants';
import type { FindingStatus, FindingSeverity } from '../../types/finding.types';
import RelatedRecords from '../../components/common/RelatedRecords';
import type { RelatedRecord } from '../../components/common/RelatedRecords';
import FindingFormDialog from './components/FindingFormDialog';

const SEV_BG: Record<FindingSeverity, string> = {
  Kritik: '#d32f2f', Yüksek: '#ed6c02', Orta: '#0288d1', Düşük: '#757575', Bilgi: '#2e7d32',
};

const CVSS_COLOR = (score: number) =>
  score >= 9 ? '#d32f2f' : score >= 7 ? '#ed6c02' : score >= 4 ? '#0288d1' : '#2e7d32';

export default function FindingDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { getFindingById, updateFinding, updateStatus, addActivity } = useFindings();
  const finding = getFindingById(id ?? '');

  const [editOpen, setEditOpen] = useState(false);
  const [newStatus, setNewStatus] = useState('');
  const [statusComment, setStatusComment] = useState('');
  const [noteText, setNoteText] = useState('');
  const [noteAuthor, setNoteAuthor] = useState('');
  const [editingRemediation, setEditingRemediation] = useState(false);
  const [remNote, setRemNote] = useState('');

  if (!finding) {
    return (
      <Box sx={{ p: 4 }}>
        <Alert severity="error">Bulgu kaydı bulunamadı.</Alert>
        <Button startIcon={<ArrowBackIcon />} onClick={() => navigate('/bulgular')} sx={{ mt: 2 }}>
          Listeye Dön
        </Button>
      </Box>
    );
  }

  const overdue = isOverdue(finding);
  const sevColor = SEV_BG[finding.severity];

  const relatedRecords: RelatedRecord[] = [
    ...(finding.incidentId ? [{
      id: finding.incidentId, no: finding.incidentNo, title: 'İlişkili Olay',
      type: 'incident' as const, status: '', path: `/olaylar/${finding.incidentId}`,
    }] : []),
    ...(finding.changeId ? [{
      id: finding.changeId, no: finding.changeNo, title: 'Giderim Değişikliği',
      type: 'change' as const, status: '', path: `/degisiklik-yonetimi/${finding.changeId}`,
    }] : []),
    ...(finding.projectId ? [{
      id: finding.projectId, no: finding.projectNo, title: 'İlişkili Proje',
      type: 'project' as const, status: '', path: `/projeler/${finding.projectId}`,
    }] : []),
    ...(finding.sdlcItemId ? [{
      id: finding.sdlcItemId, no: finding.sdlcItemNo, title: 'SDLC Kaydı',
      type: 'sdlc' as const, status: '', path: `/sdlc/${finding.sdlcItemId}`,
    }] : []),
  ];

  const handleStatusUpdate = () => {
    if (newStatus) {
      updateStatus(finding.id, newStatus as FindingStatus, statusComment, 'Kullanıcı');
      setNewStatus('');
      setStatusComment('');
    }
  };

  const handleAddNote = () => {
    if (noteText.trim()) {
      addActivity(finding.id, {
        type: 'Note',
        description: noteText,
        performedBy: noteAuthor || 'Kullanıcı',
      });
      setNoteText('');
      setNoteAuthor('');
    }
  };

  const handleRemediationSave = () => {
    updateFinding(finding.id, { remediationNote: remNote });
    setEditingRemediation(false);
  };

  const isCVE = finding.type === 'Zafiyet' || finding.type === 'GüvenlikTaraması';
  const isCompliance = finding.type === 'DenetimBulgusu' || finding.type === 'UyumAçığı';

  return (
    <Box>
      {/* Header */}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 3, flexWrap: 'wrap' }}>
        <IconButton onClick={() => navigate('/bulgular')}><ArrowBackIcon /></IconButton>
        <Typography variant="h5" fontWeight={700} sx={{ color: sevColor }}>{finding.findingNo}</Typography>
        <Chip label={FINDING_TYPE_LABELS[finding.type]} variant="outlined" size="small" />
        <Chip label={finding.severity} color={FINDING_SEVERITY_COLORS[finding.severity]} />
        <Chip label={finding.status} color={FINDING_STATUS_COLORS[finding.status]} />
        {overdue && <Chip label="⚠ Gecikmiş" color="error" variant="outlined" />}
        <Box sx={{ flex: 1 }} />
        <Button startIcon={<EditIcon />} variant="outlined" onClick={() => setEditOpen(true)}>Düzenle</Button>
        <Button startIcon={<ChangeCircleIcon />} variant="outlined" color="info"
          onClick={() => navigate('/degisiklik-yonetimi', { state: { fromFindingId: finding.id, fromFindingNo: finding.findingNo } })}>
          Değişiklik Talebi Oluştur
        </Button>
        <Button startIcon={<BugReportIcon />} variant="outlined" color="error"
          onClick={() => navigate('/olaylar', { state: { fromFindingId: finding.id, fromFindingNo: finding.findingNo } })}>
          Olay Oluştur
        </Button>
      </Box>

      <Typography variant="h6" fontWeight={700} gutterBottom>{finding.title}</Typography>

      {/* CVSS progress bar */}
      {isCVE && finding.cvssScore > 0 && (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
          <Typography variant="body2" color="text.secondary" sx={{ minWidth: 80 }}>CVSS Skoru</Typography>
          <LinearProgress
            variant="determinate" value={(finding.cvssScore / 10) * 100}
            sx={{ flex: 1, height: 10, borderRadius: 5, '& .MuiLinearProgress-bar': { bgcolor: CVSS_COLOR(finding.cvssScore) } }}
          />
          <Typography variant="body1" fontWeight={800} sx={{ color: CVSS_COLOR(finding.cvssScore), minWidth: 32 }}>
            {finding.cvssScore.toFixed(1)}
          </Typography>
        </Box>
      )}

      <Grid container spacing={3}>
        {/* Sol kolon */}
        <Grid size={{ xs: 12, md: 8 }}>

          {/* Ana Detaylar */}
          <Card sx={{ mb: 2 }}>
            <CardContent>
              <Typography variant="subtitle2" fontWeight={700} gutterBottom>Bulgu Detayları</Typography>
              <Grid container spacing={1} sx={{ mb: 2 }}>
                {[
                  ['Kaynak', finding.source],
                  ['Araç', finding.tool || '—'],
                  ['Sistem', finding.inventoryName || '—'],
                  ['Etkilenen Bileşen', finding.affectedComponent || '—'],
                  ['Oluşturma', new Date(finding.createdAt).toLocaleDateString('tr-TR')],
                  ['Son Güncelleme', new Date(finding.updatedAt).toLocaleDateString('tr-TR')],
                ].map(([label, val]) => (
                  <Grid key={label} size={{ xs: 6, md: 4 }}>
                    <Typography variant="caption" color="text.secondary">{label}</Typography>
                    <Typography variant="body2" fontWeight={600}>{val}</Typography>
                  </Grid>
                ))}
              </Grid>
              <Divider sx={{ my: 1 }} />
              <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap' }}>{finding.description}</Typography>
            </CardContent>
          </Card>

          {/* CVE Detayları */}
          {isCVE && (finding.cveId || finding.cweId || finding.cvssVector) && (
            <Card sx={{ mb: 2, border: '1px solid', borderColor: 'error.light' }}>
              <CardContent>
                <Typography variant="subtitle2" fontWeight={700} gutterBottom color="error.main">
                  CVE / Teknik Detaylar
                </Typography>
                <Grid container spacing={1}>
                  {finding.cveId && (
                    <Grid size={{ xs: 6, md: 3 }}>
                      <Typography variant="caption" color="text.secondary">CVE ID</Typography>
                      <Typography variant="body2" fontWeight={700} color="error.main">{finding.cveId}</Typography>
                    </Grid>
                  )}
                  {finding.cvssScore > 0 && (
                    <Grid size={{ xs: 6, md: 3 }}>
                      <Typography variant="caption" color="text.secondary">CVSS Skoru</Typography>
                      <Typography variant="body2" fontWeight={700} sx={{ color: CVSS_COLOR(finding.cvssScore) }}>
                        {finding.cvssScore.toFixed(1)} / 10
                      </Typography>
                    </Grid>
                  )}
                  {finding.cweId && (
                    <Grid size={{ xs: 6, md: 3 }}>
                      <Typography variant="caption" color="text.secondary">CWE</Typography>
                      <Typography variant="body2" fontWeight={600}>{finding.cweId}</Typography>
                    </Grid>
                  )}
                  {finding.cvssVector && (
                    <Grid size={{ xs: 12 }}>
                      <Typography variant="caption" color="text.secondary">CVSS Vektörü</Typography>
                      <Typography variant="body2" sx={{ fontFamily: 'monospace', fontSize: '0.75rem', bgcolor: 'grey.100', p: 0.5, borderRadius: 1 }}>
                        {finding.cvssVector}
                      </Typography>
                    </Grid>
                  )}
                </Grid>
              </CardContent>
            </Card>
          )}

          {/* Uyum Detayları */}
          {isCompliance && (finding.complianceStandard || finding.complianceClause) && (
            <Card sx={{ mb: 2, border: '1px solid', borderColor: 'warning.light' }}>
              <CardContent>
                <Typography variant="subtitle2" fontWeight={700} gutterBottom color="warning.dark">
                  Uyum / Denetim Bilgileri
                </Typography>
                <Grid container spacing={1}>
                  {[
                    ['Standart', finding.complianceStandard || '—'],
                    ['Madde / Kontrol', finding.complianceClause || '—'],
                    ['Denetim Dönemi', finding.auditPeriod || '—'],
                    ['Denetçi', finding.auditor || '—'],
                  ].map(([label, val]) => (
                    <Grid key={label} size={{ xs: 6, md: 3 }}>
                      <Typography variant="caption" color="text.secondary">{label}</Typography>
                      <Typography variant="body2" fontWeight={600}>{val}</Typography>
                    </Grid>
                  ))}
                </Grid>
              </CardContent>
            </Card>
          )}

          {/* Teknik Kanıt */}
          {finding.evidence && (
            <Card sx={{ mb: 2 }}>
              <CardContent>
                <Typography variant="subtitle2" fontWeight={700} gutterBottom>Teknik Kanıt / PoC</Typography>
                <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap', fontFamily: 'monospace', fontSize: '0.8rem', bgcolor: 'grey.50', p: 1.5, borderRadius: 1 }}>
                  {finding.evidence}
                </Typography>
              </CardContent>
            </Card>
          )}

          {/* Giderim Notu */}
          <Card sx={{ mb: 2 }}>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1 }}>
                <Typography variant="subtitle2" fontWeight={700}>Giderim Planı</Typography>
                {!editingRemediation ? (
                  <IconButton size="small" onClick={() => { setRemNote(finding.remediationNote); setEditingRemediation(true); }}>
                    <EditIcon fontSize="small" />
                  </IconButton>
                ) : (
                  <Box sx={{ display: 'flex', gap: 0.5 }}>
                    <IconButton size="small" color="primary" onClick={handleRemediationSave}><SaveIcon fontSize="small" /></IconButton>
                    <IconButton size="small" onClick={() => setEditingRemediation(false)}><CancelIcon fontSize="small" /></IconButton>
                  </Box>
                )}
              </Box>
              {editingRemediation ? (
                <TextField fullWidth multiline rows={3} value={remNote}
                  onChange={e => setRemNote(e.target.value)} size="small" />
              ) : (
                <Typography variant="body2" color={finding.remediationNote ? 'text.primary' : 'text.secondary'} sx={{ whiteSpace: 'pre-wrap' }}>
                  {finding.remediationNote || 'Henüz giderim planı girilmemiş'}
                </Typography>
              )}
              {finding.remediationOwner && (
                <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block' }}>
                  Sorumlu: <strong>{finding.remediationOwner}</strong>
                </Typography>
              )}
              {finding.riskAcceptanceReason && (
                <Alert severity="warning" sx={{ mt: 1 }}>
                  <strong>Risk Kabul Gerekçesi:</strong> {finding.riskAcceptanceReason}
                </Alert>
              )}
              {finding.verifiedAt && (
                <Alert severity="success" sx={{ mt: 1 }}>
                  <strong>Doğrulandı:</strong> {finding.verifiedBy} — {new Date(finding.verifiedAt).toLocaleDateString('tr-TR')}
                </Alert>
              )}
            </CardContent>
          </Card>

          {/* İlişkili Kayıtlar */}
          <Box sx={{ mb: 2 }}>
            <RelatedRecords records={relatedRecords} />
          </Box>

          {/* Not Ekleme */}
          <Card>
            <CardContent>
              <Typography variant="subtitle2" fontWeight={700} gutterBottom>Not Ekle</Typography>
              <Grid container spacing={1}>
                <Grid size={{ xs: 12, md: 8 }}>
                  <TextField fullWidth multiline rows={2} size="small" label="Not" value={noteText}
                    onChange={e => setNoteText(e.target.value)} />
                </Grid>
                <Grid size={{ xs: 12, md: 4 }}>
                  <TextField fullWidth size="small" label="Kişi" value={noteAuthor}
                    onChange={e => setNoteAuthor(e.target.value)} />
                  <Button fullWidth variant="outlined" size="small" startIcon={<AddCommentIcon />}
                    sx={{ mt: 1 }} onClick={handleAddNote} disabled={!noteText.trim()}>
                    Ekle
                  </Button>
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        </Grid>

        {/* Sağ Kolon */}
        <Grid size={{ xs: 12, md: 4 }}>

          {/* Önem kartı */}
          <Card sx={{ mb: 2, bgcolor: sevColor + '10', border: `2px solid ${sevColor}33` }}>
            <CardContent sx={{ textAlign: 'center' }}>
              <Typography variant="caption" color="text.secondary">Önem Derecesi</Typography>
              <Typography variant="h3" fontWeight={900} sx={{ color: sevColor }}>{finding.severity}</Typography>
              {isCVE && finding.cvssScore > 0 && (
                <Typography variant="body2" color="text.secondary">CVSS {finding.cvssScore.toFixed(1)}</Typography>
              )}
            </CardContent>
          </Card>

          {/* Giderim bilgileri */}
          <Card sx={{ mb: 2 }}>
            <CardContent>
              <Typography variant="subtitle2" fontWeight={700} gutterBottom>Giderim Takibi</Typography>
              {[
                ['Atanan', finding.assignedTo || '—'],
                ['Sorumlu', finding.remediationOwner || '—'],
              ].map(([label, val]) => (
                <Box key={label} sx={{ mb: 0.5 }}>
                  <Typography variant="caption" color="text.secondary">{label}</Typography>
                  <Typography variant="body2" fontWeight={600}>{val}</Typography>
                </Box>
              ))}
              {finding.remediationDueDate && (
                <Box sx={{ mt: 1 }}>
                  <Typography variant="caption" color="text.secondary">Son Tarih</Typography>
                  <Typography variant="body2" fontWeight={700} color={overdue ? 'error.main' : 'text.primary'}>
                    {overdue ? '⚠ ' : ''}{new Date(finding.remediationDueDate).toLocaleDateString('tr-TR')}
                  </Typography>
                </Box>
              )}
            </CardContent>
          </Card>

          {/* Durum Güncelle */}
          <Card sx={{ mb: 2 }}>
            <CardContent>
              <Typography variant="subtitle2" fontWeight={700} gutterBottom>Durum Güncelle</Typography>
              <TextField select fullWidth size="small" label="Yeni Durum" value={newStatus}
                onChange={e => setNewStatus(e.target.value)} sx={{ mb: 1 }}>
                {FINDING_STATUSES.filter(s => s !== finding.status).map(s => (
                  <MenuItem key={s} value={s}>{s}</MenuItem>
                ))}
              </TextField>
              <TextField fullWidth size="small" label="Yorum" value={statusComment}
                onChange={e => setStatusComment(e.target.value)} sx={{ mb: 1 }} />
              <Button fullWidth variant="contained" size="small" disabled={!newStatus} onClick={handleStatusUpdate}>
                Güncelle
              </Button>
            </CardContent>
          </Card>

          {/* Hızlı Aksiyonlar */}
          <Card sx={{ mb: 2 }}>
            <CardContent>
              <Typography variant="subtitle2" fontWeight={700} gutterBottom>Hızlı Aksiyonlar</Typography>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                <Button fullWidth variant="outlined" color="info" size="small" startIcon={<ChangeCircleIcon />}
                  onClick={() => navigate('/degisiklik-yonetimi', { state: { fromFindingId: finding.id, fromFindingNo: finding.findingNo } })}>
                  Değişiklik Talebi Oluştur
                </Button>
                <Button fullWidth variant="outlined" color="error" size="small" startIcon={<BugReportIcon />}
                  onClick={() => navigate('/olaylar', { state: { fromFindingId: finding.id, fromFindingNo: finding.findingNo } })}>
                  Olay Kaydı Oluştur
                </Button>
                {!['Doğrulandı', 'Kapatıldı'].includes(finding.status) && (
                  <Button fullWidth variant="outlined" color="success" size="small" startIcon={<CheckCircleIcon />}
                    onClick={() => updateStatus(finding.id, 'Doğrulandı', 'Giderim doğrulandı.', 'Kullanıcı')}>
                    Giderimi Doğrula
                  </Button>
                )}
              </Box>
            </CardContent>
          </Card>

          {/* Aktivite Zaman Çizelgesi */}
          {finding.activityLog.length > 0 && (
            <Card>
              <CardContent>
                <Typography variant="subtitle2" fontWeight={700} gutterBottom>Aktivite</Typography>
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                  {finding.activityLog.map(act => (
                    <Box key={act.id} sx={{ display: 'flex', gap: 1 }}>
                      <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: 'primary.main', mt: 0.7, flexShrink: 0 }} />
                      <Box>
                        <Typography variant="caption" color="text.secondary">
                          {act.performedBy} · {new Date(act.timestamp).toLocaleString('tr-TR')}
                        </Typography>
                        <Typography variant="body2">{act.description}</Typography>
                      </Box>
                    </Box>
                  ))}
                </Box>
              </CardContent>
            </Card>
          )}
        </Grid>
      </Grid>

      <FindingFormDialog open={editOpen} onClose={() => setEditOpen(false)} initialData={finding} />
    </Box>
  );
}
