import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Box,
  Grid,
  Card,
  CardContent,
  Typography,
  Button,
  Chip,
  Tabs,
  Tab,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Stack,
  Divider,
  IconButton,
  Tooltip,
} from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import EditIcon from '@mui/icons-material/Edit';
import EmailIcon from '@mui/icons-material/Email';
import PhoneIcon from '@mui/icons-material/Phone';
import LanguageIcon from '@mui/icons-material/Language';
import DescriptionIcon from '@mui/icons-material/Description';
import DownloadIcon from '@mui/icons-material/Download';
import AttachFileIcon from '@mui/icons-material/AttachFile';
import { useSuppliers } from '../../hooks/useSuppliers';
import { useInventory } from '../../hooks/useInventory';
import { UsageStatusChip } from '../../components/common/StatusChip';
import SupplierForm from './SupplierForm';
import type { Supplier } from '../../types/supplier.types';

const CONTRACT_TYPE_LABELS: Record<string, string> = {
  NDA: 'Gizlilik (NDA)',
  SLA: 'SLA',
  ServiceAgreement: 'Hizmet',
  SupportAgreement: 'Destek',
  MaintenanceAgreement: 'Bakım',
  PurchaseAgreement: 'Satın Alma',
  AdditionalAgreement: 'Ek Sözleşme',
  Other: 'Diğer',
};

const TYPE_LABELS: Record<string, string> = {
  Application: 'Uygulama',
  WebService: 'Web Servis',
  Integration: 'Entegrasyon',
  Device: 'Cihaz',
  Database: 'Veritabanı',
  Infrastructure: 'Altyapı',
  Platform: 'Platform',
};

const LICENSE_STATUS_COLORS: Record<string, 'default' | 'success' | 'warning' | 'error' | 'info'> = {
  'Aktif': 'success',
  'Süresi Dolmuş': 'error',
  'Yakında Dolacak': 'warning',
  'Askıya Alındı': 'default',
  'Beklemede': 'info',
};

function TabPanel({ children, value, index }: { children?: React.ReactNode; value: number; index: number }) {
  return value === index ? <Box sx={{ pt: 2 }}>{children}</Box> : null;
}

function viewFile(fileContent: string, fileType: string) {
  if (!fileContent) return;
  const dataUrl = `data:${fileType || 'application/octet-stream'};base64,${fileContent}`;
  window.open(dataUrl, '_blank');
}

function downloadFile(fileContent: string, fileType: string, fileName: string) {
  if (!fileContent) return;
  const dataUrl = `data:${fileType || 'application/octet-stream'};base64,${fileContent}`;
  const a = document.createElement('a');
  a.href = dataUrl;
  a.download = fileName;
  a.click();
}

export default function SupplierDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { getSupplierById, updateSupplier } = useSuppliers();
  const { getItemsBySupplier } = useInventory();
  const [tab, setTab] = useState(0);
  const [formOpen, setFormOpen] = useState(false);

  const supplier = id ? getSupplierById(id) : undefined;
  const inventoryItems = id ? getItemsBySupplier(id) : [];

  if (!supplier) {
    return (
      <Box sx={{ p: 3 }}>
        <Button startIcon={<ArrowBackIcon />} onClick={() => navigate('/tedarikciler')}>
          Tedarikçilere Dön
        </Button>
        <Typography variant="h6" sx={{ mt: 2 }}>Tedarikçi bulunamadı.</Typography>
      </Box>
    );
  }

  const allContracts = inventoryItems.flatMap((item) =>
    (item.contracts ?? []).map((c) => ({ ...c, itemName: item.name, itemId: item.id }))
  );

  const allLicenses = inventoryItems.flatMap((item) =>
    (item.licenses ?? []).map((l) => ({ ...l, itemName: item.name, itemId: item.id }))
  );

  return (
    <Box>
      {/* Back button */}
      <Button
        startIcon={<ArrowBackIcon />}
        onClick={() => navigate('/tedarikciler')}
        sx={{ mb: 2 }}
      >
        Tedarikçilere Dön
      </Button>

      {/* Header */}
      <Card sx={{ mb: 2 }}>
        <CardContent>
          <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: 2 }}>
            <Box>
              <Typography variant="h5" fontWeight={700}>{supplier.ad}</Typography>
              {supplier.kisaAd && (
                <Typography variant="body1" color="text.secondary">{supplier.kisaAd}</Typography>
              )}
            </Box>
            <Stack direction="row" spacing={1} alignItems="center">
              <Chip
                label={supplier.aktif ? 'Aktif' : 'Pasif'}
                color={supplier.aktif ? 'success' : 'default'}
              />
              <Button
                variant="outlined"
                startIcon={<EditIcon />}
                size="small"
                onClick={() => setFormOpen(true)}
              >
                Düzenle
              </Button>
            </Stack>
          </Box>
        </CardContent>
      </Card>

      {/* Contact info card */}
      <Card sx={{ mb: 2 }}>
        <CardContent>
          <Typography variant="subtitle1" fontWeight={700} sx={{ mb: 1.5 }}>İletişim Bilgileri</Typography>
          <Grid container spacing={2}>
            {supplier.aciklama && (
              <Grid size={{ xs: 12 }}>
                <Typography variant="body2" color="text.secondary">{supplier.aciklama}</Typography>
              </Grid>
            )}
            {supplier.iletisimKisi && (
              <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                <Typography variant="caption" color="text.secondary" display="block">İletişim Kişisi</Typography>
                <Typography variant="body2">👤 {supplier.iletisimKisi}</Typography>
              </Grid>
            )}
            {supplier.email && (
              <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                <Typography variant="caption" color="text.secondary" display="block">E-posta</Typography>
                <Stack direction="row" alignItems="center" spacing={0.5}>
                  <EmailIcon fontSize="small" color="action" />
                  <Typography variant="body2">{supplier.email}</Typography>
                </Stack>
              </Grid>
            )}
            {supplier.telefon && (
              <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                <Typography variant="caption" color="text.secondary" display="block">Telefon</Typography>
                <Stack direction="row" alignItems="center" spacing={0.5}>
                  <PhoneIcon fontSize="small" color="action" />
                  <Typography variant="body2">{supplier.telefon}</Typography>
                </Stack>
              </Grid>
            )}
            {supplier.website && (
              <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                <Typography variant="caption" color="text.secondary" display="block">Web Sitesi</Typography>
                <Stack direction="row" alignItems="center" spacing={0.5}>
                  <LanguageIcon fontSize="small" color="action" />
                  <Typography
                    variant="body2"
                    component="a"
                    href={supplier.website}
                    target="_blank"
                    rel="noreferrer"
                    color="primary.main"
                  >
                    {supplier.website}
                  </Typography>
                </Stack>
              </Grid>
            )}
            {supplier.hizmetTuru.length > 0 && (
              <Grid size={{ xs: 12 }}>
                <Divider sx={{ mb: 1 }} />
                <Typography variant="caption" color="text.secondary" display="block" sx={{ mb: 0.5 }}>Hizmet Türleri</Typography>
                <Stack direction="row" flexWrap="wrap" gap={0.5}>
                  {supplier.hizmetTuru.map((t) => (
                    <Chip key={t} label={t} size="small" variant="outlined" />
                  ))}
                </Stack>
              </Grid>
            )}
          </Grid>
        </CardContent>
      </Card>

      {/* Tabs */}
      <Card>
        <Box sx={{ borderBottom: 1, borderColor: 'divider', px: 2 }}>
          <Tabs value={tab} onChange={(_, v) => setTab(v)}>
            <Tab label={`Ürünler & Hizmetler (${inventoryItems.length})`} />
            <Tab label={`Sözleşmeler (${allContracts.length})`} />
            <Tab label={`Lisanslar (${allLicenses.length})`} />
          </Tabs>
        </Box>

        <Box sx={{ p: 2 }}>
          {/* Tab 0: Products / Services */}
          <TabPanel value={tab} index={0}>
            {inventoryItems.length === 0 ? (
              <Typography variant="body2" color="text.secondary">
                Bu tedarikçiye ait envanter kaydı bulunamadı.
              </Typography>
            ) : (
              <TableContainer component={Paper} variant="outlined">
                <Table size="small">
                  <TableHead>
                    <TableRow sx={{ bgcolor: 'grey.50' }}>
                      <TableCell sx={{ fontWeight: 700 }}>Ürün / Hizmet</TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>Tip</TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>Hizmet Detayı</TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>Durum</TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>Lisans</TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>Sözleşme</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {inventoryItems.map((item) => (
                      <TableRow key={item.id} hover>
                        <TableCell>
                          <Typography variant="body2" fontWeight={600}>{item.name}</Typography>
                          {item.description && (
                            <Typography
                              variant="caption"
                              color="text.secondary"
                              sx={{ display: 'block', maxWidth: 220, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}
                            >
                              {item.description}
                            </Typography>
                          )}
                        </TableCell>
                        <TableCell>
                          <Chip
                            label={TYPE_LABELS[item.inventoryType] ?? item.inventoryType}
                            size="small"
                            color="primary"
                            variant="outlined"
                          />
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2">{item.serviceDetail || '—'}</Typography>
                        </TableCell>
                        <TableCell>
                          <UsageStatusChip status={item.usageStatus} />
                        </TableCell>
                        <TableCell>
                          {(item.licenses ?? []).length > 0 ? (
                            <Chip label={`${item.licenses.length} lisans`} size="small" color="success" variant="outlined" />
                          ) : (
                            <Typography variant="caption" color="text.disabled">—</Typography>
                          )}
                        </TableCell>
                        <TableCell>
                          {(item.contracts ?? []).length > 0 ? (
                            <Chip label={`${item.contracts.length} sözleşme`} size="small" color="info" variant="outlined" />
                          ) : (
                            <Typography variant="caption" color="text.disabled">—</Typography>
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            )}
          </TabPanel>

          {/* Tab 1: All contracts */}
          <TabPanel value={tab} index={1}>
            {allContracts.length === 0 ? (
              <Typography variant="body2" color="text.secondary">
                Bu tedarikçiye ait sözleşme bulunamadı.
              </Typography>
            ) : (
              <TableContainer component={Paper} variant="outlined">
                <Table size="small">
                  <TableHead>
                    <TableRow sx={{ bgcolor: 'grey.50' }}>
                      <TableCell sx={{ fontWeight: 700 }}>Sözleşme</TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>Tip</TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>Envanter</TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>Başlangıç</TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>Bitiş</TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>Dosya</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {allContracts.map((doc) => (
                      <TableRow key={`${doc.itemId}-${doc.id}`} hover>
                        <TableCell>
                          <Typography variant="body2" fontWeight={600}>{doc.contractName}</Typography>
                          {doc.contractNo && (
                            <Typography variant="caption" color="text.secondary">No: {doc.contractNo}</Typography>
                          )}
                          {doc.description && (
                            <Typography variant="caption" color="text.secondary" display="block">{doc.description}</Typography>
                          )}
                        </TableCell>
                        <TableCell>
                          {doc.contractType ? (
                            <Chip
                              label={CONTRACT_TYPE_LABELS[doc.contractType] ?? doc.contractType}
                              size="small"
                              color="primary"
                              variant="outlined"
                            />
                          ) : (
                            <Typography variant="caption" color="text.disabled">—</Typography>
                          )}
                        </TableCell>
                        <TableCell>
                          <Chip label={doc.itemName} size="small" variant="outlined" />
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2">{doc.startDate || '—'}</Typography>
                        </TableCell>
                        <TableCell>
                          <Typography
                            variant="body2"
                            color={doc.endDate && new Date(doc.endDate) < new Date() ? 'error' : 'inherit'}
                          >
                            {doc.endDate || '—'}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          {doc.fileName ? (
                            <Stack direction="row" alignItems="center" spacing={0.5}>
                              <AttachFileIcon fontSize="small" color="action" />
                              <Typography
                                variant="caption"
                                sx={{ maxWidth: 100, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}
                              >
                                {doc.fileName}
                              </Typography>
                              <Tooltip title="Görüntüle">
                                <IconButton size="small" onClick={() => viewFile(doc.fileContent, doc.fileType)}>
                                  <DescriptionIcon fontSize="small" />
                                </IconButton>
                              </Tooltip>
                              <Tooltip title="İndir">
                                <IconButton size="small" onClick={() => downloadFile(doc.fileContent, doc.fileType, doc.fileName)}>
                                  <DownloadIcon fontSize="small" />
                                </IconButton>
                              </Tooltip>
                            </Stack>
                          ) : (
                            <Typography variant="caption" color="text.disabled">Yok</Typography>
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            )}
          </TabPanel>

          {/* Tab 2: All licenses */}
          <TabPanel value={tab} index={2}>
            {allLicenses.length === 0 ? (
              <Typography variant="body2" color="text.secondary">
                Bu tedarikçiye ait lisans kaydı bulunamadı.
              </Typography>
            ) : (
              <TableContainer component={Paper} variant="outlined">
                <Table size="small">
                  <TableHead>
                    <TableRow sx={{ bgcolor: 'grey.50' }}>
                      <TableCell sx={{ fontWeight: 700 }}>Lisans Adı</TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>Tedarikçi</TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>Tip</TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>Bitiş Tarihi</TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>Durum</TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>Envanter</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {allLicenses.map((lic) => (
                      <TableRow key={`${lic.itemId}-${lic.id}`} hover>
                        <TableCell>
                          <Typography variant="body2" fontWeight={600}>{lic.licenseName}</Typography>
                          {lic.version && (
                            <Typography variant="caption" color="text.secondary">v{lic.version}</Typography>
                          )}
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2">{lic.vendor || '—'}</Typography>
                        </TableCell>
                        <TableCell>
                          {lic.licenseType ? (
                            <Chip label={lic.licenseType} size="small" variant="outlined" />
                          ) : (
                            <Typography variant="caption" color="text.disabled">—</Typography>
                          )}
                        </TableCell>
                        <TableCell>
                          <Typography
                            variant="body2"
                            color={lic.expiryDate && new Date(lic.expiryDate) < new Date() ? 'error' : 'inherit'}
                          >
                            {lic.expiryDate || '—'}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          {lic.status ? (
                            <Chip
                              label={lic.status}
                              size="small"
                              color={LICENSE_STATUS_COLORS[lic.status] ?? 'default'}
                            />
                          ) : (
                            <Typography variant="caption" color="text.disabled">—</Typography>
                          )}
                        </TableCell>
                        <TableCell>
                          <Chip label={lic.itemName} size="small" variant="outlined" />
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            )}
          </TabPanel>
        </Box>
      </Card>

      <SupplierForm
        open={formOpen}
        onClose={() => setFormOpen(false)}
        onSubmit={(data) => {
          if (id) updateSupplier(id, data as Partial<Supplier>);
          setFormOpen(false);
        }}
        initialData={supplier}
      />
    </Box>
  );
}
