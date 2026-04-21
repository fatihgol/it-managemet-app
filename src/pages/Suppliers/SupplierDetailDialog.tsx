import {
  Dialog, DialogTitle, DialogContent, DialogActions, Button,
  Box, Typography, Tabs, Tab, Table, TableBody, TableCell,
  TableContainer, TableHead, TableRow, Paper, Chip, Stack,
  Divider, IconButton, Tooltip,
} from '@mui/material';
import DescriptionIcon from '@mui/icons-material/Description';
import DownloadIcon from '@mui/icons-material/Download';
import AttachFileIcon from '@mui/icons-material/AttachFile';
import EmailIcon from '@mui/icons-material/Email';
import PhoneIcon from '@mui/icons-material/Phone';
import LanguageIcon from '@mui/icons-material/Language';
import { useState } from 'react';
import type { Supplier } from '../../types/supplier.types';
import type { InventoryItem } from '../../types/inventory.types';
import { UsageStatusChip } from '../../components/common/StatusChip';

const CONTRACT_TYPE_LABELS: Record<string, string> = {
  NDA: 'Gizlilik (NDA)', SLA: 'SLA', ServiceAgreement: 'Hizmet',
  SupportAgreement: 'Destek', MaintenanceAgreement: 'Bakım',
  PurchaseAgreement: 'Satın Alma', AdditionalAgreement: 'Ek Sözleşme', Other: 'Diğer',
};

const TYPE_LABELS: Record<string, string> = {
  Application: 'Uygulama', WebService: 'Web Servis', Integration: 'Entegrasyon',
  Device: 'Cihaz', Database: 'Veritabanı', Infrastructure: 'Altyapı', Platform: 'Platform',
};

function TabPanel({ children, value, index }: { children?: React.ReactNode; value: number; index: number }) {
  return value === index ? <Box sx={{ pt: 2 }}>{children}</Box> : null;
}

interface Props {
  open: boolean;
  onClose: () => void;
  supplier: Supplier;
  inventoryItems: InventoryItem[];
}

export default function SupplierDetailDialog({ open, onClose, supplier, inventoryItems }: Props) {
  const [tab, setTab] = useState(0);

  // Collect all contracts across all inventory items of this supplier
  const allContracts = inventoryItems.flatMap(item =>
    (item.contracts ?? []).map(c => ({ ...c, itemName: item.name, itemId: item.id }))
  );

  const downloadFile = (fileContent: string, fileType: string, fileName: string) => {
    if (!fileContent) return;
    const dataUrl = `data:${fileType || 'application/octet-stream'};base64,${fileContent}`;
    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = fileName;
    a.click();
  };

  const viewFile = (fileContent: string, fileType: string) => {
    if (!fileContent) return;
    const dataUrl = `data:${fileType || 'application/octet-stream'};base64,${fileContent}`;
    window.open(dataUrl, '_blank');
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="lg" fullWidth>
      <DialogTitle>
        <Stack direction="row" alignItems="center" justifyContent="space-between">
          <Box>
            <Typography variant="h6" fontWeight={700}>{supplier.ad}</Typography>
            {supplier.kisaAd && (
              <Typography variant="body2" color="text.secondary">{supplier.kisaAd}</Typography>
            )}
          </Box>
          <Chip label={supplier.aktif ? 'Aktif' : 'Pasif'} color={supplier.aktif ? 'success' : 'default'} />
        </Stack>
      </DialogTitle>

      <DialogContent sx={{ pt: 0 }}>
        {/* Supplier contact info */}
        <Paper variant="outlined" sx={{ p: 1.5, mb: 2 }}>
          <Stack direction="row" flexWrap="wrap" gap={2}>
            {supplier.aciklama && (
              <Typography variant="body2" color="text.secondary" sx={{ width: '100%' }}>
                {supplier.aciklama}
              </Typography>
            )}
            {supplier.iletisimKisi && (
              <Typography variant="body2">👤 {supplier.iletisimKisi}</Typography>
            )}
            {supplier.email && (
              <Stack direction="row" alignItems="center" spacing={0.5}>
                <EmailIcon fontSize="small" color="action" />
                <Typography variant="body2">{supplier.email}</Typography>
              </Stack>
            )}
            {supplier.telefon && (
              <Stack direction="row" alignItems="center" spacing={0.5}>
                <PhoneIcon fontSize="small" color="action" />
                <Typography variant="body2">{supplier.telefon}</Typography>
              </Stack>
            )}
            {supplier.website && (
              <Stack direction="row" alignItems="center" spacing={0.5}>
                <LanguageIcon fontSize="small" color="action" />
                <Typography variant="body2" component="a" href={supplier.website}
                  target="_blank" rel="noreferrer" color="primary.main">
                  {supplier.website}
                </Typography>
              </Stack>
            )}
          </Stack>
          {supplier.hizmetTuru.length > 0 && (
            <>
              <Divider sx={{ my: 1 }} />
              <Stack direction="row" flexWrap="wrap" gap={0.5}>
                {supplier.hizmetTuru.map(t => (
                  <Chip key={t} label={t} size="small" variant="outlined" />
                ))}
              </Stack>
            </>
          )}
        </Paper>

        <Tabs value={tab} onChange={(_, v) => setTab(v)} sx={{ borderBottom: 1, borderColor: 'divider', mb: 0 }}>
          <Tab label={`Ürünler & Hizmetler (${inventoryItems.length})`} />
          <Tab label={`Sözleşmeler (${allContracts.length})`} />
        </Tabs>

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
                  {inventoryItems.map(item => (
                    <TableRow key={item.id} hover>
                      <TableCell>
                        <Typography variant="body2" fontWeight={600}>{item.name}</Typography>
                        {item.description && (
                          <Typography variant="caption" color="text.secondary"
                            sx={{ display: 'block', maxWidth: 220, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                            {item.description}
                          </Typography>
                        )}
                      </TableCell>
                      <TableCell>
                        <Chip label={TYPE_LABELS[item.inventoryType] ?? item.inventoryType}
                          size="small" color="primary" variant="outlined" />
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2">{item.serviceDetail || '—'}</Typography>
                      </TableCell>
                      <TableCell>
                        <UsageStatusChip status={item.usageStatus} size="small" />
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
                  {allContracts.map(doc => (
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
                        {doc.contractType
                          ? <Chip label={CONTRACT_TYPE_LABELS[doc.contractType] ?? doc.contractType}
                              size="small" color="primary" variant="outlined" />
                          : <Typography variant="caption" color="text.disabled">—</Typography>}
                      </TableCell>
                      <TableCell>
                        <Chip label={doc.itemName} size="small" variant="outlined" />
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2">{doc.startDate || '—'}</Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2"
                          color={doc.endDate && new Date(doc.endDate) < new Date() ? 'error' : 'inherit'}>
                          {doc.endDate || '—'}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        {doc.fileName ? (
                          <Stack direction="row" alignItems="center" spacing={0.5}>
                            <AttachFileIcon fontSize="small" color="action" />
                            <Typography variant="caption"
                              sx={{ maxWidth: 100, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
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
      </DialogContent>

      <DialogActions>
        <Button onClick={onClose}>Kapat</Button>
      </DialogActions>
    </Dialog>
  );
}
