import { useState } from 'react';
import { v4 as uuidv4 } from 'uuid';
import {
  Box, Button, Dialog, DialogTitle, DialogContent, DialogActions,
  Table, TableHead, TableBody, TableRow, TableCell, TableContainer,
  TextField, MenuItem, IconButton, Tooltip, Chip, Typography,
  Switch, FormControlLabel, Divider, Stack, Collapse, Paper,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import LockIcon from '@mui/icons-material/Lock';
import PublicIcon from '@mui/icons-material/Public';
import StorageIcon from '@mui/icons-material/Storage';
import RouterIcon from '@mui/icons-material/Router';
import type {
  Environment, DbConnection, DbEngine, DbAccessType,
  InfrastructureType, GatewayType,
} from '../../../types/inventory.types';

const DB_ENGINES: DbEngine[] = ['Oracle', 'MSSQL', 'PostgreSQL', 'MongoDB', 'MySQL', 'Redis', 'Elasticsearch', 'SQLite', 'Other', ''];
const INFRA_TYPES: InfrastructureType[] = ['Server', 'LB', 'K8S', 'LB+Server', 'LB+K8S', 'LB+K8S+Server', 'Cloud', 'Container', 'Other', ''];
const GATEWAY_TYPES: GatewayType[] = ['WSO2', 'Kong', 'NGINX', 'APIM', 'Traefik', 'HAProxy', 'Istio', 'Envoy', 'Other', ''];

const ACCESS_LABELS: Record<DbAccessType, string> = {
  read: 'Okuma',
  write: 'Yazma',
  readwrite: 'Okuma/Yazma',
};

const EMPTY_GW = { hasGateway: false, gatewayType: '' as GatewayType, gatewayHost: '', description: '' };

const EMPTY_DB: Omit<DbConnection, 'id'> = {
  dbEngine: '', dbHost: '', dbName: '', port: '',
  accessType: 'readwrite', isMaster: false, description: '',
};

function makeEmptyEnv(name = ''): Environment {
  return {
    id: uuidv4(), name,
    serverHosts: '', webUrl: '', port: '', notes: '',
    infrastructureType: '', isInternetFacing: false,
    hasSsl: false, sslCertLocation: '',
    databases: [], gateway: { ...EMPTY_GW },
  };
}

interface Props {
  value: Environment[];
  onChange: (envs: Environment[]) => void;
}

export default function EnvironmentsEditor({ value, onChange }: Props) {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingEnv, setEditingEnv] = useState<Environment | null>(null);
  const [envForm, setEnvForm] = useState<Environment>(makeEmptyEnv());

  // DB editing sub-state inside dialog
  const [dbDialogOpen, setDbDialogOpen] = useState(false);
  const [editingDbIdx, setEditingDbIdx] = useState<number | null>(null);
  const [dbForm, setDbForm] = useState<Omit<DbConnection, 'id'>>(EMPTY_DB);

  /* ── Open env dialog ─────────────────────────────────── */
  const openAdd = () => {
    const env = makeEmptyEnv();
    setEditingEnv(null);
    setEnvForm(env);
    setDialogOpen(true);
  };

  const openEdit = (env: Environment) => {
    setEditingEnv(env);
    setEnvForm({ ...env, databases: env.databases.map(d => ({ ...d })), gateway: { ...env.gateway } });
    setDialogOpen(true);
  };

  const handleDelete = (id: string) => {
    onChange(value.filter(e => e.id !== id));
  };

  /* ── Save env ────────────────────────────────────────── */
  const handleSave = () => {
    if (!envForm.name.trim()) return;
    if (editingEnv) {
      onChange(value.map(e => e.id === editingEnv.id ? envForm : e));
    } else {
      onChange([...value, envForm]);
    }
    setDialogOpen(false);
  };

  const setEnv = (field: keyof Environment, val: unknown) =>
    setEnvForm(prev => ({ ...prev, [field]: val }));

  const setGw = (field: string, val: unknown) =>
    setEnvForm(prev => ({ ...prev, gateway: { ...prev.gateway, [field]: val } }));

  /* ── DB operations (inside env dialog) ──────────────── */
  const openAddDb = () => {
    setDbForm({ ...EMPTY_DB });
    setEditingDbIdx(null);
    setDbDialogOpen(true);
  };

  const openEditDb = (idx: number) => {
    const { id: _id, ...rest } = envForm.databases[idx];
    setDbForm(rest);
    setEditingDbIdx(idx);
    setDbDialogOpen(true);
  };

  const saveDb = () => {
    const db: DbConnection = { id: editingDbIdx !== null ? envForm.databases[editingDbIdx].id : uuidv4(), ...dbForm };
    const dbs = editingDbIdx !== null
      ? envForm.databases.map((d, i) => i === editingDbIdx ? db : d)
      : [...envForm.databases, db];
    // If this is master, unset others
    const finalDbs = db.isMaster ? dbs.map(d => d.id === db.id ? d : { ...d, isMaster: false }) : dbs;
    setEnvForm(prev => ({ ...prev, databases: finalDbs }));
    setDbDialogOpen(false);
  };

  const deleteDb = (idx: number) => {
    setEnvForm(prev => ({ ...prev, databases: prev.databases.filter((_, i) => i !== idx) }));
  };

  /* ─────────────────────────────────────────────────────── */

  return (
    <Box>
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
              <TableCell width={80} />
            </TableRow>
          </TableHead>
          <TableBody>
            {value.length === 0 && (
              <TableRow>
                <TableCell colSpan={7} align="center" sx={{ py: 3, color: 'text.secondary' }}>
                  Ortam tanımlanmamış. Aşağıdan ekleyin.
                </TableCell>
              </TableRow>
            )}
            {value.map(env => (
              <TableRow key={env.id} hover>
                <TableCell>
                  <Typography variant="body2" fontWeight={600}>{env.name}</Typography>
                </TableCell>
                <TableCell>
                  {env.serverHosts && (
                    <Typography variant="caption" display="block" color="text.secondary">🖥 {env.serverHosts}</Typography>
                  )}
                  {env.webUrl && (
                    <Typography variant="caption" display="block">🌐 {env.webUrl}</Typography>
                  )}
                  {env.port && (
                    <Typography variant="caption" display="block" color="text.secondary">:{env.port}</Typography>
                  )}
                </TableCell>
                <TableCell>
                  {env.infrastructureType
                    ? <Chip label={env.infrastructureType} size="small" color="primary" variant="outlined" />
                    : <Typography variant="caption" color="text.disabled">—</Typography>}
                </TableCell>
                <TableCell>
                  <Stack direction="row" gap={0.5} flexWrap="wrap">
                    {env.isInternetFacing && (
                      <Chip icon={<PublicIcon />} label="İnternet" size="small" color="warning" variant="outlined" />
                    )}
                    {env.hasSsl && (
                      <Chip icon={<LockIcon />} label="SSL" size="small" color="success" variant="outlined" />
                    )}
                  </Stack>
                </TableCell>
                <TableCell>
                  {env.databases.length > 0 ? (
                    <Chip
                      icon={<StorageIcon />}
                      label={`${env.databases.length} DB`}
                      size="small"
                      color="secondary"
                      variant="outlined"
                    />
                  ) : (
                    <Typography variant="caption" color="text.disabled">—</Typography>
                  )}
                </TableCell>
                <TableCell>
                  {env.gateway.hasGateway ? (
                    <Chip
                      icon={<RouterIcon />}
                      label={env.gateway.gatewayType || 'Gateway'}
                      size="small"
                      color="info"
                      variant="outlined"
                    />
                  ) : (
                    <Typography variant="caption" color="text.disabled">—</Typography>
                  )}
                </TableCell>
                <TableCell>
                  <Tooltip title="Düzenle">
                    <IconButton size="small" onClick={() => openEdit(env)}><EditIcon fontSize="small" /></IconButton>
                  </Tooltip>
                  <Tooltip title="Sil">
                    <IconButton size="small" color="error" onClick={() => handleDelete(env.id)}><DeleteIcon fontSize="small" /></IconButton>
                  </Tooltip>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      <Button size="small" startIcon={<AddIcon />} variant="outlined" sx={{ mt: 1 }} onClick={openAdd}>
        Ortam Ekle
      </Button>

      {/* ── Environment Edit Dialog ────────────────────────── */}
      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth="md" fullWidth
        PaperProps={{ sx: { maxHeight: '90vh' } }}>
        <DialogTitle>{editingEnv ? `Ortam Düzenle: ${editingEnv.name}` : 'Yeni Ortam'}</DialogTitle>
        <DialogContent dividers>
          <Stack spacing={2}>
            {/* Basic info */}
            <Typography variant="subtitle2" fontWeight={700} color="primary">Temel Bilgiler</Typography>
            <Stack direction="row" spacing={2}>
              <TextField
                label="Ortam Adı *" size="small" sx={{ flex: 1 }}
                value={envForm.name}
                onChange={e => setEnv('name', e.target.value)}
                placeholder="Production, Pre-Prod, Test, Dev, UAT..."
              />
              <TextField
                label="Web URL" size="small" sx={{ flex: 2 }}
                value={envForm.webUrl}
                onChange={e => setEnv('webUrl', e.target.value)}
              />
            </Stack>
            <Stack direction="row" spacing={2}>
              <TextField
                label="Sunucu / Host(lar)" size="small" sx={{ flex: 2 }}
                value={envForm.serverHosts}
                onChange={e => setEnv('serverHosts', e.target.value)}
                placeholder="host1, host2"
              />
              <TextField
                label="Port" size="small" sx={{ flex: 1 }}
                value={envForm.port}
                onChange={e => setEnv('port', e.target.value)}
              />
              <TextField
                select label="Altyapı Tipi" size="small" sx={{ flex: 1.5 }}
                value={envForm.infrastructureType}
                onChange={e => setEnv('infrastructureType', e.target.value)}
              >
                {INFRA_TYPES.map(t => <MenuItem key={t} value={t}>{t || '—'}</MenuItem>)}
              </TextField>
            </Stack>
            <Stack direction="row" spacing={2} alignItems="center">
              <FormControlLabel
                control={<Switch size="small" checked={envForm.isInternetFacing}
                  onChange={e => setEnv('isInternetFacing', e.target.checked)} />}
                label={<Typography variant="caption">İnternete Açık</Typography>}
              />
              <FormControlLabel
                control={<Switch size="small" checked={envForm.hasSsl}
                  onChange={e => setEnv('hasSsl', e.target.checked)} />}
                label={<Typography variant="caption">SSL Var</Typography>}
              />
              <Collapse in={envForm.hasSsl} orientation="horizontal" sx={{ flex: 1 }}>
                <TextField
                  label="SSL Sertifika Konumu" size="small" fullWidth
                  value={envForm.sslCertLocation}
                  onChange={e => setEnv('sslCertLocation', e.target.value)}
                  placeholder="/etc/ssl/certs/app.pem"
                />
              </Collapse>
            </Stack>
            <TextField
              label="Notlar" size="small" multiline rows={2}
              value={envForm.notes}
              onChange={e => setEnv('notes', e.target.value)}
            />

            <Divider />

            {/* Databases */}
            <Stack direction="row" alignItems="center" justifyContent="space-between">
              <Typography variant="subtitle2" fontWeight={700} color="primary">
                Veritabanı Bağlantıları
              </Typography>
              <Button size="small" startIcon={<AddIcon />} onClick={openAddDb}>DB Ekle</Button>
            </Stack>

            {envForm.databases.length === 0 ? (
              <Typography variant="caption" color="text.secondary">Henüz veritabanı eklenmedi.</Typography>
            ) : (
              <TableContainer component={Paper} variant="outlined">
                <Table size="small">
                  <TableHead>
                    <TableRow sx={{ bgcolor: 'grey.50' }}>
                      <TableCell sx={{ fontWeight: 600 }}>Engine</TableCell>
                      <TableCell sx={{ fontWeight: 600 }}>Host</TableCell>
                      <TableCell sx={{ fontWeight: 600 }}>DB Adı</TableCell>
                      <TableCell sx={{ fontWeight: 600 }}>Port</TableCell>
                      <TableCell sx={{ fontWeight: 600 }}>Erişim</TableCell>
                      <TableCell sx={{ fontWeight: 600 }}>Master</TableCell>
                      <TableCell sx={{ fontWeight: 600 }}>Açıklama</TableCell>
                      <TableCell width={70} />
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {envForm.databases.map((db, idx) => (
                      <TableRow key={db.id} hover>
                        <TableCell>
                          <Chip label={db.dbEngine || '—'} size="small" variant="outlined" />
                        </TableCell>
                        <TableCell><Typography variant="caption">{db.dbHost || '—'}</Typography></TableCell>
                        <TableCell><Typography variant="caption" fontWeight={600}>{db.dbName || '—'}</Typography></TableCell>
                        <TableCell><Typography variant="caption">{db.port || '—'}</Typography></TableCell>
                        <TableCell>
                          <Chip
                            label={ACCESS_LABELS[db.accessType]}
                            size="small"
                            color={db.accessType === 'read' ? 'success' : db.accessType === 'write' ? 'warning' : 'primary'}
                            variant="outlined"
                          />
                        </TableCell>
                        <TableCell>
                          {db.isMaster && <Chip label="Master" size="small" color="error" />}
                        </TableCell>
                        <TableCell>
                          <Typography variant="caption" color="text.secondary">{db.description || '—'}</Typography>
                        </TableCell>
                        <TableCell>
                          <IconButton size="small" onClick={() => openEditDb(idx)}><EditIcon fontSize="small" /></IconButton>
                          <IconButton size="small" color="error" onClick={() => deleteDb(idx)}><DeleteIcon fontSize="small" /></IconButton>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            )}

            <Divider />

            {/* Gateway */}
            <Stack direction="row" alignItems="center" spacing={2}>
              <Typography variant="subtitle2" fontWeight={700} color="primary">
                API Gateway / Reverse Proxy
              </Typography>
              <FormControlLabel
                control={<Switch size="small" checked={envForm.gateway.hasGateway}
                  onChange={e => setGw('hasGateway', e.target.checked)} />}
                label={<Typography variant="caption">{envForm.gateway.hasGateway ? 'Var' : 'Yok'}</Typography>}
              />
            </Stack>

            <Collapse in={envForm.gateway.hasGateway}>
              <Stack spacing={2}>
                <Stack direction="row" spacing={2}>
                  <TextField
                    select label="Gateway Tipi" size="small" sx={{ flex: 1 }}
                    value={envForm.gateway.gatewayType}
                    onChange={e => setGw('gatewayType', e.target.value)}
                  >
                    {GATEWAY_TYPES.map(t => <MenuItem key={t} value={t}>{t || '—'}</MenuItem>)}
                  </TextField>
                  <TextField
                    label="Gateway Host / URL" size="small" sx={{ flex: 2 }}
                    value={envForm.gateway.gatewayHost}
                    onChange={e => setGw('gatewayHost', e.target.value)}
                    placeholder="https://gw.internal:8243"
                  />
                </Stack>
                <TextField
                  label="Açıklama" size="small" multiline rows={2}
                  value={envForm.gateway.description}
                  onChange={e => setGw('description', e.target.value)}
                  placeholder="Tüm dış entegrasyonlar bu gateway üzerinden geçer..."
                />
              </Stack>
            </Collapse>
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDialogOpen(false)}>İptal</Button>
          <Button variant="contained" onClick={handleSave} disabled={!envForm.name.trim()}>Kaydet</Button>
        </DialogActions>
      </Dialog>

      {/* ── DB Edit Dialog ───────────────────────────────── */}
      <Dialog open={dbDialogOpen} onClose={() => setDbDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>{editingDbIdx !== null ? 'Veritabanı Düzenle' : 'Veritabanı Ekle'}</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ mt: 1 }}>
            <Stack direction="row" spacing={2}>
              <TextField
                select label="DB Engine" size="small" sx={{ flex: 1 }}
                value={dbForm.dbEngine}
                onChange={e => setDbForm(p => ({ ...p, dbEngine: e.target.value as DbEngine }))}
              >
                {DB_ENGINES.map(e => <MenuItem key={e} value={e}>{e || '—'}</MenuItem>)}
              </TextField>
              <TextField
                label="DB Host" size="small" sx={{ flex: 2 }}
                value={dbForm.dbHost}
                onChange={e => setDbForm(p => ({ ...p, dbHost: e.target.value }))}
              />
            </Stack>
            <Stack direction="row" spacing={2}>
              <TextField
                label="DB Adı" size="small" sx={{ flex: 2 }}
                value={dbForm.dbName}
                onChange={e => setDbForm(p => ({ ...p, dbName: e.target.value }))}
              />
              <TextField
                label="Port" size="small" sx={{ flex: 1 }}
                value={dbForm.port}
                onChange={e => setDbForm(p => ({ ...p, port: e.target.value }))}
              />
            </Stack>
            <Stack direction="row" spacing={2} alignItems="center">
              <TextField
                select label="Erişim Tipi" size="small" sx={{ flex: 1 }}
                value={dbForm.accessType}
                onChange={e => setDbForm(p => ({ ...p, accessType: e.target.value as DbAccessType }))}
              >
                <MenuItem value="read">Okuma</MenuItem>
                <MenuItem value="write">Yazma</MenuItem>
                <MenuItem value="readwrite">Okuma / Yazma</MenuItem>
              </TextField>
              <FormControlLabel
                control={<Switch size="small" checked={dbForm.isMaster}
                  onChange={e => setDbForm(p => ({ ...p, isMaster: e.target.checked }))} />}
                label={<Typography variant="caption">Master DB</Typography>}
              />
            </Stack>
            <TextField
              label="Açıklama" size="small" multiline rows={2}
              value={dbForm.description}
              onChange={e => setDbForm(p => ({ ...p, description: e.target.value }))}
              placeholder="Ana uygulama veritabanı, Salt okunur replica vb."
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDbDialogOpen(false)}>İptal</Button>
          <Button variant="contained" onClick={saveDb}>Kaydet</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
