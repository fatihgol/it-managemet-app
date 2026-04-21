import { useState } from 'react';
import { v4 as uuidv4 } from 'uuid';
import {
  Box, Button, IconButton, Stack, Typography, Chip, Tooltip,
  Dialog, DialogTitle, DialogContent, DialogActions,
  TextField, MenuItem, Table, TableBody, TableCell,
  TableContainer, TableHead, TableRow, Paper, Alert,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import VerifiedIcon from '@mui/icons-material/Verified';
import type { LicenseRecord, LicenseType, LicenseItemStatus } from '../../../types/inventory.types';

const LICENSE_TYPES: { value: LicenseType; label: string }[] = [
  { value: 'Perpetual', label: 'Süresiz (Perpetual)' },
  { value: 'Subscription', label: 'Abonelik (Subscription)' },
  { value: 'Enterprise', label: 'Kurumsal (Enterprise)' },
  { value: 'PerUser', label: 'Kullanıcı Başına' },
  { value: 'PerDevice', label: 'Cihaz Başına' },
  { value: 'Concurrent', label: 'Eşzamanlı (Concurrent)' },
  { value: 'OEM', label: 'OEM' },
  { value: 'Trial', label: 'Deneme (Trial)' },
  { value: 'Freeware', label: 'Freeware' },
  { value: 'OpenSource', label: 'Açık Kaynak' },
  { value: 'Other', label: 'Diğer' },
];

const LICENSE_STATUSES: { value: LicenseItemStatus; color: 'success' | 'error' | 'warning' | 'default' | 'info' }[] = [
  { value: 'Aktif', color: 'success' },
  { value: 'Süresi Dolmuş', color: 'error' },
  { value: 'Yakında Dolacak', color: 'warning' },
  { value: 'Askıya Alındı', color: 'default' },
  { value: 'Beklemede', color: 'info' },
];

const CURRENCIES = ['TRY', 'USD', 'EUR', 'GBP'];

const EMPTY: Omit<LicenseRecord, 'id'> = {
  licenseName: '', vendor: '', version: '', licenseType: '',
  purchaseDate: '', validityPeriod: '', expiryDate: '', renewalDate: '',
  userCount: '', deviceCount: '', cost: '', currency: 'TRY',
  licenseKey: '', status: 'Aktif', notes: '',
};

interface Props {
  value: LicenseRecord[];
  onChange: (records: LicenseRecord[]) => void;
  readOnly?: boolean;
}

export default function LicensesEditor({ value, onChange, readOnly = false }: Props) {
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<LicenseRecord | null>(null);
  const [form, setForm] = useState<Omit<LicenseRecord, 'id'>>(EMPTY);

  const openAdd = () => { setEditing(null); setForm(EMPTY); setOpen(true); };
  const openEdit = (r: LicenseRecord) => {
    setEditing(r);
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { id, ...rest } = r;
    setForm(rest);
    setOpen(true);
  };

  const handleSave = () => {
    if (!form.licenseName.trim()) return;
    if (editing) {
      onChange(value.map(r => r.id === editing.id ? { ...form, id: editing.id } : r));
    } else {
      onChange([...value, { ...form, id: uuidv4() }]);
    }
    setOpen(false);
  };

  const handleDelete = (id: string) => onChange(value.filter(r => r.id !== id));

  const set = (f: keyof typeof form, v: unknown) => setForm(prev => ({ ...prev, [f]: v }));

  const statusColor = (s: LicenseItemStatus) =>
    LICENSE_STATUSES.find(x => x.value === s)?.color ?? 'default';

  return (
    <Box>
      {!readOnly && (
        <Box sx={{ mb: 2 }}>
          <Button variant="outlined" startIcon={<AddIcon />} onClick={openAdd}>
            Lisans Ekle
          </Button>
        </Box>
      )}

      {value.length === 0 ? (
        <Alert severity="info" icon={<VerifiedIcon />}>
          {readOnly ? 'Henüz lisans kaydı eklenmemiş.' : 'Lisans kaydı eklemek için butona tıklayın.'}
        </Alert>
      ) : (
        <TableContainer component={Paper} variant="outlined">
          <Table size="small">
            <TableHead>
              <TableRow sx={{ bgcolor: 'grey.50' }}>
                <TableCell sx={{ fontWeight: 700 }}>Lisans Adı</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Üretici/Satıcı</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Tip</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Versiyon</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Kullanıcı/Cihaz</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Bitiş Tarihi</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Yenileme</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Durum</TableCell>
                {!readOnly && <TableCell sx={{ fontWeight: 700, width: 80 }} />}
              </TableRow>
            </TableHead>
            <TableBody>
              {value.map(r => (
                <TableRow key={r.id} hover>
                  <TableCell>
                    <Typography variant="body2" fontWeight={600}>{r.licenseName}</Typography>
                    {r.cost && (
                      <Typography variant="caption" color="text.secondary">
                        {r.cost} {r.currency}
                      </Typography>
                    )}
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2">{r.vendor || '—'}</Typography>
                  </TableCell>
                  <TableCell>
                    {r.licenseType
                      ? <Chip label={LICENSE_TYPES.find(t => t.value === r.licenseType)?.label ?? r.licenseType}
                          size="small" variant="outlined" />
                      : <Typography variant="caption" color="text.disabled">—</Typography>}
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2">{r.version || '—'}</Typography>
                  </TableCell>
                  <TableCell>
                    <Stack direction="row" spacing={0.5}>
                      {r.userCount && <Chip label={`👤 ${r.userCount}`} size="small" variant="outlined" />}
                      {r.deviceCount && <Chip label={`💻 ${r.deviceCount}`} size="small" variant="outlined" />}
                      {!r.userCount && !r.deviceCount && <Typography variant="caption" color="text.disabled">—</Typography>}
                    </Stack>
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2" color={r.status === 'Süresi Dolmuş' ? 'error' : 'inherit'}>
                      {r.expiryDate || '—'}
                    </Typography>
                    {r.validityPeriod && (
                      <Typography variant="caption" color="text.secondary">{r.validityPeriod}</Typography>
                    )}
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2">{r.renewalDate || '—'}</Typography>
                  </TableCell>
                  <TableCell>
                    {r.status
                      ? <Chip label={r.status} size="small" color={statusColor(r.status)} />
                      : <Typography variant="caption" color="text.disabled">—</Typography>}
                  </TableCell>
                  {!readOnly && (
                    <TableCell>
                      <Tooltip title="Düzenle">
                        <IconButton size="small" onClick={() => openEdit(r)}><EditIcon fontSize="small" /></IconButton>
                      </Tooltip>
                      <Tooltip title="Sil">
                        <IconButton size="small" color="error" onClick={() => handleDelete(r.id)}><DeleteIcon fontSize="small" /></IconButton>
                      </Tooltip>
                    </TableCell>
                  )}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      <Dialog open={open} onClose={() => setOpen(false)} maxWidth="md" fullWidth>
        <DialogTitle>{editing ? 'Lisans Düzenle' : 'Yeni Lisans Ekle'}</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ mt: 1 }}>
            <Stack direction="row" spacing={2}>
              <TextField label="Lisans Adı *" fullWidth value={form.licenseName}
                onChange={e => set('licenseName', e.target.value)} />
              <TextField label="Üretici / Satıcı" fullWidth value={form.vendor}
                onChange={e => set('vendor', e.target.value)} />
            </Stack>
            <Stack direction="row" spacing={2}>
              <TextField select label="Lisans Tipi" fullWidth value={form.licenseType}
                onChange={e => set('licenseType', e.target.value)}>
                <MenuItem value=""><em>Seçiniz</em></MenuItem>
                {LICENSE_TYPES.map(t => <MenuItem key={t.value} value={t.value}>{t.label}</MenuItem>)}
              </TextField>
              <TextField label="Versiyon" fullWidth value={form.version}
                onChange={e => set('version', e.target.value)} />
              <TextField select label="Durum" fullWidth value={form.status}
                onChange={e => set('status', e.target.value as LicenseItemStatus)}>
                {LICENSE_STATUSES.map(s => <MenuItem key={s.value} value={s.value}>{s.value}</MenuItem>)}
              </TextField>
            </Stack>
            <Stack direction="row" spacing={2}>
              <TextField label="Satın Alma Tarihi" type="date" fullWidth value={form.purchaseDate}
                onChange={e => set('purchaseDate', e.target.value)}
                InputLabelProps={{ shrink: true }} />
              <TextField label="Geçerlilik Süresi" fullWidth value={form.validityPeriod}
                placeholder="örn: 1 Yıl, Süresiz"
                onChange={e => set('validityPeriod', e.target.value)} />
              <TextField label="Bitiş Tarihi" type="date" fullWidth value={form.expiryDate}
                onChange={e => set('expiryDate', e.target.value)}
                InputLabelProps={{ shrink: true }} />
              <TextField label="Yenileme Tarihi" type="date" fullWidth value={form.renewalDate}
                onChange={e => set('renewalDate', e.target.value)}
                InputLabelProps={{ shrink: true }} />
            </Stack>
            <Stack direction="row" spacing={2}>
              <TextField label="Kullanıcı Sayısı" fullWidth value={form.userCount}
                onChange={e => set('userCount', e.target.value)} />
              <TextField label="Cihaz Sayısı" fullWidth value={form.deviceCount}
                onChange={e => set('deviceCount', e.target.value)} />
              <TextField label="Maliyet" fullWidth value={form.cost}
                onChange={e => set('cost', e.target.value)} />
              <TextField select label="Para Birimi" fullWidth value={form.currency}
                onChange={e => set('currency', e.target.value)}>
                {CURRENCIES.map(c => <MenuItem key={c} value={c}>{c}</MenuItem>)}
              </TextField>
            </Stack>
            <TextField label="Lisans Anahtarı" fullWidth value={form.licenseKey}
              onChange={e => set('licenseKey', e.target.value)}
              placeholder="Opsiyonel — hassas bilgi" />
            <TextField label="Notlar" fullWidth multiline rows={2} value={form.notes}
              onChange={e => set('notes', e.target.value)} />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpen(false)}>İptal</Button>
          <Button variant="contained" onClick={handleSave} disabled={!form.licenseName.trim()}>
            {editing ? 'Güncelle' : 'Ekle'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
