import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Box, Grid, Card, CardContent, Typography, Button, Chip, Tabs, Tab,
  Table, TableBody, TableCell, TableRow, TableContainer, TableHead,
  Divider, Stack, Paper,
} from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import EditIcon from '@mui/icons-material/Edit';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import CancelIcon from '@mui/icons-material/Cancel';
import LockIcon from '@mui/icons-material/Lock';
import PublicIcon from '@mui/icons-material/Public';
import StorageIcon from '@mui/icons-material/Storage';
import RouterIcon from '@mui/icons-material/Router';
import { useInventory } from '../../hooks/useInventory';
import { useSuppliers } from '../../hooks/useSuppliers';
import { UsageStatusChip } from '../../components/common/StatusChip';
import { formatDate } from '../../utils/dateUtils';
import DiagramsManager from './components/DiagramsManager';
import AutoTopologyView from './components/AutoTopologyView';
import LicensesEditor from './components/LicensesEditor';
import ContractsEditor from './components/ContractsEditor';
import InventoryForm from './InventoryForm';
import type { Environment } from '../../types/inventory.types';

const TYPE_LABELS: Record<string, string> = {
  Application: 'Uygulama', WebService: 'Web Servis', Integration: 'Entegrasyon',
  Device: 'Cihaz', Database: 'Veritabanı', Infrastructure: 'Altyapı', Platform: 'Platform',
};

const DIRECTION_LABELS: Record<string, string> = {
  inbound: 'Gelen', outbound: 'Giden', bidirectional: 'Çift Yönlü',
};

const ACCESS_LABELS: Record<string, string> = {
  read: 'Okuma', write: 'Yazma', readwrite: 'Okuma/Yazma',
};

function InfoRow({ label, value }: { label: string; value?: string }) {
  if (!value) return null;
  return (
    <TableRow>
      <TableCell sx={{ fontWeight: 600, color: 'text.secondary', width: '40%', py: 1 }}>{label}</TableCell>
      <TableCell sx={{ py: 1 }}>{value}</TableCell>
    </TableRow>
  );
}

function BoolRow({ label, value }: { label: string; value: boolean }) {
  return (
    <TableRow>
      <TableCell sx={{ fontWeight: 600, color: 'text.secondary', width: '60%', py: 1 }}>{label}</TableCell>
      <TableCell sx={{ py: 1 }}>
        {value ? <CheckCircleIcon color="success" fontSize="small" /> : <CancelIcon color="disabled" fontSize="small" />}
      </TableCell>
    </TableRow>
  );
}

function EnvTable({ environments }: { environments: Environment[] }) {
  if (environments.length === 0) {
    return <Typography variant="body2" color="text.secondary">Ortam tanımlanmamış.</Typography>;
  }
  return (
    <TableContainer component={Paper} variant="outlined">
      <Table size="small">
        <TableHead>
          <TableRow sx={{ bgcolor: 'grey.50' }}>
            <TableCell sx={{ fontWeight: 700 }}>Ortam</TableCell>
            <TableCell sx={{ fontWeight: 700 }}>Sunucu / URL</TableCell>
            <TableCell sx={{ fontWeight: 700 }}>Altyapı</TableCell>
            <TableCell sx={{ fontWeight: 700 }}>Nitelikler</TableCell>
            <TableCell sx={{ fontWeight: 700 }}>Veritabanları</TableCell>
            <TableCell sx={{ fontWeight: 700 }}>Gateway</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {environments.map(env => (
            <TableRow key={env.id} hover sx={{ cursor: 'default' }}>
              <TableCell><Typography variant="body2" fontWeight={600}>{env.name}</Typography></TableCell>
              <TableCell>
                {env.serverHosts && <Typography variant="caption" display="block">🖥 {env.serverHosts}</Typography>}
                {env.webUrl && <Typography variant="caption" display="block">🌐 {env.webUrl}</Typography>}
                {env.port && <Typography variant="caption" display="block" color="text.secondary">:{env.port}</Typography>}
              </TableCell>
              <TableCell>
                {env.infrastructureType
                  ? <Chip label={env.infrastructureType} size="small" color="primary" variant="outlined" />
                  : <Typography variant="caption" color="text.disabled">—</Typography>}
              </TableCell>
              <TableCell>
                <Stack direction="row" gap={0.5} flexWrap="wrap">
                  {env.isInternetFacing && <Chip icon={<PublicIcon />} label="İnternet" size="small" color="warning" variant="outlined" />}
                  {env.hasSsl && <Chip icon={<LockIcon />} label="SSL" size="small" color="success" variant="outlined" />}
                  {env.hasSsl && env.sslCertLocation && (
                    <Typography variant="caption" color="text.secondary" sx={{ alignSelf: 'center' }}>
                      {env.sslCertLocation}
                    </Typography>
                  )}
                </Stack>
              </TableCell>
              <TableCell>
                {env.databases.length > 0 ? (
                  <Stack spacing={0.5}>
                    {env.databases.map(db => (
                      <Stack key={db.id} direction="row" alignItems="center" spacing={0.5}>
                        <StorageIcon fontSize="small" color="action" />
                        <Chip label={db.dbEngine || 'DB'} size="small" variant="outlined" />
                        <Typography variant="caption">{db.dbName}</Typography>
                        <Chip
                          label={ACCESS_LABELS[db.accessType]}
                          size="small"
                          color={db.accessType === 'read' ? 'success' : db.accessType === 'write' ? 'warning' : 'primary'}
                          variant="outlined"
                        />
                        {db.isMaster && <Chip label="Master" size="small" color="error" />}
                      </Stack>
                    ))}
                  </Stack>
                ) : (
                  <Typography variant="caption" color="text.disabled">—</Typography>
                )}
              </TableCell>
              <TableCell>
                {env.gateway.hasGateway ? (
                  <Stack spacing={0.25}>
                    <Chip icon={<RouterIcon />} label={env.gateway.gatewayType || 'Gateway'} size="small" color="info" variant="outlined" />
                    {env.gateway.gatewayHost && (
                      <Typography variant="caption" color="text.secondary">{env.gateway.gatewayHost}</Typography>
                    )}
                    {env.gateway.description && (
                      <Typography variant="caption" color="text.secondary">{env.gateway.description}</Typography>
                    )}
                  </Stack>
                ) : (
                  <Typography variant="caption" color="text.disabled">—</Typography>
                )}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
}

function TabPanel({ children, value, index }: { children?: React.ReactNode; index: number; value: number }) {
  return value === index ? <Box sx={{ pt: 2 }}>{children}</Box> : null;
}

export default function InventoryDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { getItemById, updateItem, allItems } = useInventory();
  const { allSuppliers } = useSuppliers();
  const item = getItemById(id ?? '');
  const [tab, setTab] = useState(0);
  const [editOpen, setEditOpen] = useState(false);

  if (!item) {
    return (
      <Box>
        <Button startIcon={<ArrowBackIcon />} onClick={() => navigate('/envanter')}>Geri</Button>
        <Typography sx={{ mt: 2 }}>Kayıt bulunamadı.</Typography>
      </Box>
    );
  }

  const environments = item.environments ?? [];

  return (
    <Box>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3, flexWrap: 'wrap' }}>
        <Button startIcon={<ArrowBackIcon />} onClick={() => navigate('/envanter')}>Envanter Listesi</Button>
        <Box sx={{ flexGrow: 1 }}>
          <Typography variant="h5" fontWeight={700}>{item.name}</Typography>
          {item.parentName && (
            <Typography variant="body2" color="text.secondary">Ana Envanter: {item.parentName}</Typography>
          )}
        </Box>
        <Chip label={TYPE_LABELS[item.inventoryType] ?? item.inventoryType} color="primary" variant="outlined" />
        <UsageStatusChip status={item.usageStatus} size="medium" />
        <Chip label={item.deploymentType} color={item.deploymentType === 'Cloud' ? 'info' : 'default'} />
        <Button variant="contained" startIcon={<EditIcon />} onClick={() => setEditOpen(true)}>Düzenle</Button>
      </Box>

      <Tabs value={tab} onChange={(_, v) => setTab(v)} sx={{ mb: 2, borderBottom: 1, borderColor: 'divider' }} variant="scrollable">
        <Tab label="Genel" />
        <Tab label={`Ortamlar (${environments.length})`} />
        <Tab label="Değişiklik & Onay" />
        <Tab label={`Entegrasyonlar (${item.integrations.length})`} />
        <Tab label={`Lisanslar (${(item.licenses ?? []).length})`} />
        <Tab label={`Sözleşmeler (${(item.contracts ?? []).length})`} />
        <Tab label={`Diyagramlar (${item.diagrams.length})`} />
        <Tab label="Topoloji" />
      </Tabs>

      {/* Tab 0: Genel */}
      <TabPanel value={tab} index={0}>
        <Grid container spacing={3}>
          <Grid size={{ xs: 12, md: 6 }}>
            <Card>
              <CardContent>
                <Typography variant="h6" fontWeight={700} gutterBottom>Temel Bilgiler</Typography>
                <Table size="small"><TableBody>
                  <InfoRow label="Açıklama" value={item.description} />
                  <InfoRow label="Hizmet Sağlayıcı" value={item.supplierName} />
                  <InfoRow label="Hizmet Detayı" value={item.serviceDetail} />
                  <InfoRow label="Lisans Durumu" value={item.licenseStatus} />
                  <InfoRow label="Oluşturma Tarihi" value={formatDate(item.createdAt)} />
                  <InfoRow label="Güncelleme Tarihi" value={formatDate(item.updatedAt)} />
                </TableBody></Table>
              </CardContent>
            </Card>
          </Grid>
          <Grid size={{ xs: 12, md: 6 }}>
            <Card>
              <CardContent>
                <Typography variant="h6" fontWeight={700} gutterBottom>Sahiplik</Typography>
                <Table size="small"><TableBody>
                  <InfoRow label="IT Sistem Sahibi" value={item.itSystemOwner} />
                  <InfoRow label="IT Birimi" value={item.itUnit} />
                  <InfoRow label="IT Departmanı" value={item.itDepartment} />
                  <InfoRow label="İş Birimi Sahibi" value={item.businessOwner} />
                  <InfoRow label="İş Birimi Departmanı" value={item.businessDepartment} />
                </TableBody></Table>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </TabPanel>

      {/* Tab 1: Ortamlar */}
      <TabPanel value={tab} index={1}>
        <Card>
          <CardContent>
            {item.environmentNotes && (
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>{item.environmentNotes}</Typography>
            )}
            <EnvTable environments={environments} />
          </CardContent>
        </Card>
      </TabPanel>

      {/* Tab 2: Değişiklik & Onay */}
      <TabPanel value={tab} index={2}>
        <Grid container spacing={3}>
          <Grid size={{ xs: 12, md: 7 }}>
            <Card>
              <CardContent>
                <Typography variant="h6" fontWeight={700} gutterBottom>Değişiklik Senaryosu</Typography>
                <Typography variant="body2">{item.approvalConfig.changeScenario || '-'}</Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid size={{ xs: 12, md: 5 }}>
            <Card>
              <CardContent>
                <Typography variant="h6" fontWeight={700} gutterBottom>Onay Gereksinimleri</Typography>
                <Table size="small"><TableBody>
                  <BoolRow label="Değişiklik Komitesi Onayı" value={item.approvalConfig.requiresCommitteeApproval} />
                  <BoolRow label="IT Sistem Sahibi Onayı" value={item.approvalConfig.requiresITOwnerApproval} />
                  <BoolRow label="İş Birimi Sahibi Onayı" value={item.approvalConfig.requiresBusinessOwnerApproval} />
                </TableBody></Table>
                {item.approvalConfig.notifyList.length > 0 && (
                  <>
                    <Divider sx={{ my: 1.5 }} />
                    <Typography variant="subtitle2" fontWeight={700} gutterBottom>Bildirim Listesi</Typography>
                    <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap' }}>
                      {item.approvalConfig.notifyList.map(n => (
                        <Chip key={n} label={n} size="small" variant="outlined" />
                      ))}
                    </Box>
                  </>
                )}
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </TabPanel>

      {/* Tab 3: Entegrasyonlar */}
      <TabPanel value={tab} index={3}>
        <Card>
          <CardContent>
            {item.integrations.length === 0 ? (
              <Typography variant="body2" color="text.secondary">Entegrasyon tanımlanmamış.</Typography>
            ) : (
              <TableContainer>
                <Table size="small">
                  <TableHead>
                    <TableRow sx={{ bgcolor: 'grey.50' }}>
                      <TableCell sx={{ fontWeight: 700 }}>Entegrasyon</TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>Kaynak</TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>Protokol</TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>Yön</TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>Format</TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>Endpoint'ler</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {item.integrations.map(intg => (
                      <TableRow key={intg.id} hover>
                        <TableCell>
                          <Typography variant="body2" fontWeight={600}>{intg.name}</Typography>
                          {intg.description && <Typography variant="caption" color="text.secondary">{intg.description}</Typography>}
                        </TableCell>
                        <TableCell>
                          <Chip
                            label={intg.sourceType === 'internal' ? intg.inventoryName : intg.externalSystemName}
                            size="small" color={intg.sourceType === 'internal' ? 'primary' : 'warning'} variant="outlined"
                          />
                        </TableCell>
                        <TableCell><Typography variant="body2">{intg.protocol || '-'}</Typography></TableCell>
                        <TableCell><Typography variant="body2">{DIRECTION_LABELS[intg.direction] ?? intg.direction}</Typography></TableCell>
                        <TableCell><Typography variant="body2">{intg.dataFormat || '-'}</Typography></TableCell>
                        <TableCell>
                          {intg.endpoints.length > 0 ? (
                            <Stack spacing={0.25}>
                              {intg.endpoints.map(ep => (
                                <Box key={ep.environmentId}>
                                  <Typography variant="caption" fontWeight={600}>{ep.environmentName}: </Typography>
                                  <Typography variant="caption" color="primary.main">{ep.url}</Typography>
                                  {ep.notes && <Typography variant="caption" color="text.secondary"> ({ep.notes})</Typography>}
                                </Box>
                              ))}
                            </Stack>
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
          </CardContent>
        </Card>
      </TabPanel>

      {/* Tab 4: Lisanslar */}
      <TabPanel value={tab} index={4}>
        <Card>
          <CardContent>
            <LicensesEditor value={item.licenses ?? []} onChange={() => {}} readOnly />
          </CardContent>
        </Card>
      </TabPanel>

      {/* Tab 5: Sözleşmeler */}
      <TabPanel value={tab} index={5}>
        <Card>
          <CardContent>
            <ContractsEditor value={item.contracts ?? []} onChange={() => {}} readOnly />
          </CardContent>
        </Card>
      </TabPanel>

      {/* Tab 6: Diyagramlar */}
      <TabPanel value={tab} index={6}>
        <DiagramsManager value={item.diagrams} onChange={() => {}} readOnly />
      </TabPanel>

      {/* Tab 7: Topoloji */}
      <TabPanel value={tab} index={7}>
        <Card>
          <CardContent>
            <AutoTopologyView environments={environments} itemName={item.name} integrations={item.integrations} />
          </CardContent>
        </Card>
      </TabPanel>

      <InventoryForm
        open={editOpen}
        onClose={() => setEditOpen(false)}
        onSubmit={(data) => { updateItem(item.id, data); setEditOpen(false); }}
        initialData={item}
        suppliers={allSuppliers}
        allItems={allItems}
      />
    </Box>
  );
}
