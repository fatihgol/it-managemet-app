import { useState } from 'react';
import {
  Box, Button, Dialog, DialogTitle, DialogContent, DialogActions,
  TextField, MenuItem, Table, TableHead, TableBody, TableRow, TableCell,
  TableContainer, IconButton, Chip, Typography, Tooltip, Stack, Divider, Paper,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import LinkIcon from '@mui/icons-material/Link';
import { v4 as uuidv4 } from 'uuid';
import type {
  IntegrationItem, IntegrationProtocol, IntegrationEndpoint, Environment,
} from '../../../types/inventory.types';
import type { InventoryItem } from '../../../types/inventory.types';
import { INTEGRATION_PROTOCOLS, INTEGRATION_DIRECTIONS } from '../../../utils/constants';

interface IntegrationsEditorProps {
  value: IntegrationItem[];
  onChange: (items: IntegrationItem[]) => void;
  allInventoryItems: InventoryItem[];
  currentItemId?: string;
  environments: Environment[];
}

const EMPTY_ITEM: Omit<IntegrationItem, 'id'> = {
  name: '', sourceType: 'internal',
  inventoryId: '', inventoryName: '', externalSystemName: '',
  description: '', protocol: '', direction: 'bidirectional', dataFormat: '',
  endpoints: [],
};

const DIRECTION_LABELS: Record<string, string> = {
  inbound: 'Gelen', outbound: 'Giden', bidirectional: 'Çift Yönlü',
};

export default function IntegrationsEditor({
  value, onChange, allInventoryItems, currentItemId, environments,
}: IntegrationsEditorProps) {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editIndex, setEditIndex] = useState<number | null>(null);
  const [form, setForm] = useState<Omit<IntegrationItem, 'id'>>(EMPTY_ITEM);

  const availableItems = allInventoryItems.filter(i => i.id !== currentItemId);

  const set = (field: string, val: unknown) => setForm(prev => ({ ...prev, [field]: val }));

  const buildDefaultEndpoints = (): IntegrationEndpoint[] =>
    environments.map(env => ({ environmentId: env.id, environmentName: env.name, url: '', notes: '' }));

  const openAdd = () => {
    setForm({ ...EMPTY_ITEM, endpoints: buildDefaultEndpoints() });
    setEditIndex(null);
    setDialogOpen(true);
  };

  const openEdit = (idx: number) => {
    const { id: _id, ...rest } = value[idx];
    const existing = rest.endpoints ?? [];
    const merged = environments.map(env => {
      const found = existing.find(e => e.environmentId === env.id);
      return found ?? { environmentId: env.id, environmentName: env.name, url: '', notes: '' };
    });
    setForm({ ...rest, endpoints: merged });
    setEditIndex(idx);
    setDialogOpen(true);
  };

  const handleSave = () => {
    const filteredEndpoints = form.endpoints.filter(e => e.url.trim());
    const item: IntegrationItem = {
      id: editIndex !== null ? value[editIndex].id : uuidv4(),
      ...form,
      endpoints: filteredEndpoints,
    };
    if (editIndex !== null) {
      const next = [...value]; next[editIndex] = item; onChange(next);
    } else {
      onChange([...value, item]);
    }
    setDialogOpen(false);
  };

  const handleDelete = (idx: number) => onChange(value.filter((_, i) => i !== idx));

  const handleInventorySelect = (invId: string) => {
    const found = availableItems.find(i => i.id === invId);
    set('inventoryId', invId);
    set('inventoryName', found?.name ?? '');
    if (!form.name) set('name', found?.name ?? '');
  };

  const setEndpoint = (envId: string, field: 'url' | 'notes', val: string) => {
    setForm(prev => ({
      ...prev,
      endpoints: prev.endpoints.map(e =>
        e.environmentId === envId ? { ...e, [field]: val } : e
      ),
    }));
  };

  const isValid = form.name.trim() &&
    (form.sourceType === 'internal' ? !!form.inventoryId : !!form.externalSystemName.trim());

  return (
    <Box>
      {value.length === 0 ? (
        <Box sx={{ py: 3, textAlign: 'center', color: 'text.secondary' }}>
          <Typography variant="body2">Henüz entegrasyon tanımlanmamış.</Typography>
        </Box>
      ) : (
        <TableContainer component={Paper} variant="outlined" sx={{ mb: 1 }}>
          <Table size="small">
            <TableHead>
              <TableRow sx={{ bgcolor: 'grey.50' }}>
                <TableCell sx={{ fontWeight: 700 }}>Entegrasyon</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Kaynak</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Protokol</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Yön</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Format</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Endpoint</TableCell>
                <TableCell width={80} />
              </TableRow>
            </TableHead>
            <TableBody>
              {value.map((item, idx) => (
                <TableRow key={item.id} hover>
                  <TableCell>
                    <Typography variant="body2" fontWeight={600}>{item.name}</Typography>
                    {item.description && (
                      <Typography variant="caption" color="text.secondary">{item.description}</Typography>
                    )}
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={item.sourceType === 'internal' ? item.inventoryName : item.externalSystemName}
                      size="small"
                      color={item.sourceType === 'internal' ? 'primary' : 'warning'}
                      variant="outlined"
                    />
                  </TableCell>
                  <TableCell><Typography variant="body2">{item.protocol || '-'}</Typography></TableCell>
                  <TableCell><Typography variant="body2">{DIRECTION_LABELS[item.direction] ?? item.direction}</Typography></TableCell>
                  <TableCell><Typography variant="body2">{item.dataFormat || '-'}</Typography></TableCell>
                  <TableCell>
                    {item.endpoints.length > 0 ? (
                      <Chip icon={<LinkIcon />} label={`${item.endpoints.length} endpoint`} size="small" color="info" variant="outlined" />
                    ) : (
                      <Typography variant="caption" color="text.disabled">—</Typography>
                    )}
                  </TableCell>
                  <TableCell>
                    <Tooltip title="Düzenle">
                      <IconButton size="small" onClick={() => openEdit(idx)}><EditIcon fontSize="small" /></IconButton>
                    </Tooltip>
                    <Tooltip title="Sil">
                      <IconButton size="small" color="error" onClick={() => handleDelete(idx)}><DeleteIcon fontSize="small" /></IconButton>
                    </Tooltip>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      <Button size="small" startIcon={<AddIcon />} variant="outlined" onClick={openAdd}>
        Entegrasyon Ekle
      </Button>

      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth="sm" fullWidth
        PaperProps={{ sx: { maxHeight: '90vh' } }}>
        <DialogTitle>{editIndex !== null ? 'Entegrasyon Düzenle' : 'Yeni Entegrasyon'}</DialogTitle>
        <DialogContent dividers>
          <Stack spacing={2}>
            <TextField
              select fullWidth label="Kaynak Türü" value={form.sourceType}
              onChange={e => set('sourceType', e.target.value)}
            >
              <MenuItem value="internal">Dahili (Envanter)</MenuItem>
              <MenuItem value="external">Harici Sistem</MenuItem>
            </TextField>

            {form.sourceType === 'internal' ? (
              <TextField
                select fullWidth label="Envanter Kaydı *" value={form.inventoryId}
                onChange={e => handleInventorySelect(e.target.value)}
              >
                <MenuItem value=""><em>Seçiniz</em></MenuItem>
                {availableItems.map(i => (
                  <MenuItem key={i.id} value={i.id}>{i.name}</MenuItem>
                ))}
              </TextField>
            ) : (
              <TextField
                fullWidth label="Harici Sistem Adı *" value={form.externalSystemName}
                onChange={e => set('externalSystemName', e.target.value)}
              />
            )}

            <TextField fullWidth label="Entegrasyon Adı *" value={form.name}
              onChange={e => set('name', e.target.value)} />

            <Stack direction="row" spacing={2}>
              <TextField
                select fullWidth label="Protokol" value={form.protocol}
                onChange={e => set('protocol', e.target.value as IntegrationProtocol | '')}
              >
                <MenuItem value=""><em>-</em></MenuItem>
                {INTEGRATION_PROTOCOLS.map(p => <MenuItem key={p} value={p}>{p}</MenuItem>)}
              </TextField>
              <TextField
                select fullWidth label="Yön" value={form.direction}
                onChange={e => set('direction', e.target.value)}
              >
                {INTEGRATION_DIRECTIONS.map(d => (
                  <MenuItem key={d.value} value={d.value}>{d.label}</MenuItem>
                ))}
              </TextField>
            </Stack>

            <TextField fullWidth label="Veri Formatı (JSON, XML, CSV...)" value={form.dataFormat}
              onChange={e => set('dataFormat', e.target.value)} />

            <TextField fullWidth multiline rows={2} label="Açıklama" value={form.description}
              onChange={e => set('description', e.target.value)} />

            {environments.length > 0 && (
              <>
                <Divider />
                <Typography variant="subtitle2" fontWeight={700} color="primary">
                  Ortam Endpoint Bilgileri
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  Her ortam için entegrasyon endpoint URL'ini girin (opsiyonel)
                </Typography>
                {environments.map(env => {
                  const ep = form.endpoints.find(e => e.environmentId === env.id);
                  return (
                    <Box key={env.id}>
                      <Typography variant="caption" fontWeight={600} color="text.secondary">
                        {env.name}
                        {env.gateway.hasGateway && env.gateway.gatewayType && (
                          <Chip
                            label={`via ${env.gateway.gatewayType}`}
                            size="small" color="info"
                            sx={{ ml: 1, height: 16, fontSize: 10 }}
                          />
                        )}
                      </Typography>
                      <Stack direction="row" spacing={1} sx={{ mt: 0.5 }}>
                        <TextField
                          size="small" fullWidth label="Endpoint URL"
                          value={ep?.url ?? ''}
                          onChange={e => setEndpoint(env.id, 'url', e.target.value)}
                          placeholder="https://api.example.com/v1/..."
                        />
                        <TextField
                          size="small" sx={{ flex: '0 0 180px' }} label="Not"
                          value={ep?.notes ?? ''}
                          onChange={e => setEndpoint(env.id, 'notes', e.target.value)}
                        />
                      </Stack>
                    </Box>
                  );
                })}
              </>
            )}
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDialogOpen(false)}>İptal</Button>
          <Button variant="contained" onClick={handleSave} disabled={!isValid}>Kaydet</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
