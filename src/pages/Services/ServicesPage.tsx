import { useState, useEffect, useMemo, useCallback } from 'react';
import {
  Box, Card, TextField, MenuItem, Grid, Typography, IconButton, Tooltip,
  Chip, Table, TableHead, TableBody, TableRow, TableCell, TablePagination,
  TableContainer, Button, Dialog, DialogTitle, DialogContent, DialogActions,
  Stack, Autocomplete, ToggleButtonGroup, ToggleButton, Divider, Paper,
} from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import AddIcon from '@mui/icons-material/Add';
import DownloadIcon from '@mui/icons-material/Download';
import PersonAddIcon from '@mui/icons-material/PersonAdd';
import { useServices } from '../../hooks/useServices';
import { useSuppliers } from '../../hooks/useSuppliers';
import { useInventory } from '../../hooks/useInventory';
import type { ServiceRecord, ServiceCategory, ServiceFrequency, ServiceStatus } from '../../types/service.types';
import type { Supplier } from '../../types/supplier.types';
import type { InventoryItem } from '../../types/inventory.types';
import PageHeader from '../../components/layout/PageHeader';
import ConfirmDialog from '../../components/common/ConfirmDialog';

/* ── Label / color maps ──────────────────────────────────── */

const CATEGORY_META: Record<ServiceCategory, { label: string; icon: string; color: 'info' | 'secondary' | 'warning' }> = {
  Training:    { label: 'Eğitim',       icon: '🎓', color: 'info' },
  Consulting:  { label: 'Danışmanlık',  icon: '💼', color: 'secondary' },
  Maintenance: { label: 'Bakım',        icon: '🔧', color: 'warning' },
};

const FREQUENCY_META: Record<ServiceFrequency, { label: string; desc: string }> = {
  OneTime:    { label: 'Anlık',      desc: 'Tek seferlik' },
  Periodic:   { label: 'Periyodik',  desc: 'Düzenli aralıklar' },
  Continuous: { label: 'Sürekli',    desc: 'Kesintisiz devam' },
};

const STATUS_META: Record<ServiceStatus, { label: string; color: 'success' | 'info' | 'default' | 'error' }> = {
  Active:    { label: 'Aktif',      color: 'success' },
  Planned:   { label: 'Planlandı',  color: 'info' },
  Completed: { label: 'Tamamlandı', color: 'default' },
  Cancelled: { label: 'İptal',      color: 'error' },
};

const CURRENCIES = ['TRY', 'USD', 'EUR', 'GBP'];

/* ── Export helpers ──────────────────────────────────────── */

function exportCSV(records: ServiceRecord[]) {
  const headers = [
    'Hizmet Adı', 'Kategori', 'Durum', 'Sıklık', 'Periyot',
    'Tedarikçi', 'İlgili Envanter', 'Başlangıç', 'Bitiş', 'Sonraki Tarih',
    'Katılımcılar', 'Maliyet', 'Para Birimi', 'Notlar',
  ];
  const rows = records.map(r => [
    r.name,
    CATEGORY_META[r.category].label,
    STATUS_META[r.status].label,
    FREQUENCY_META[r.frequency].label,
    r.periodInterval,
    r.supplierName,
    r.inventoryName,
    r.startDate,
    r.endDate,
    r.nextDate,
    r.participants.join('; '),
    r.cost,
    r.currency,
    r.notes,
  ]);

  const csv = [headers, ...rows]
    .map(row => row.map(cell => `"${String(cell ?? '').replace(/"/g, '""')}"`).join(','))
    .join('\r\n');

  const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `hizmet-yonetimi-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

/* ── Form ─────────────────────────────────────────────────── */

type ServiceFormData = Omit<ServiceRecord, 'id' | 'createdAt' | 'updatedAt'>;

const EMPTY_FORM: ServiceFormData = {
  category: 'Training', name: '', description: '',
  supplierId: '', supplierName: '', inventoryId: '', inventoryName: '',
  frequency: 'OneTime', status: 'Planned',
  startDate: '', endDate: '', nextDate: '', periodInterval: '',
  participants: [], cost: '', currency: 'TRY', notes: '',
};

interface FormDialogProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: ServiceFormData) => void;
  initialData?: ServiceRecord | null;
  suppliers: Supplier[];
  allItems: InventoryItem[];
}

function ServiceFormDialog({ open, onClose, onSubmit, initialData, suppliers, allItems }: FormDialogProps) {
  const [form, setForm] = useState<ServiceFormData>(EMPTY_FORM);
  const [participantInput, setParticipantInput] = useState('');

  useEffect(() => {
    if (open) {
      if (initialData) {
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        const { id: _id, createdAt: _c, updatedAt: _u, ...rest } = initialData;
        setForm({ ...rest, participants: rest.participants ?? [] });
      } else {
        setForm(EMPTY_FORM);
      }
      setParticipantInput('');
    }
  }, [open, initialData]);

  const set = useCallback(<K extends keyof ServiceFormData>(field: K, value: ServiceFormData[K]) => {
    setForm(prev => ({ ...prev, [field]: value }));
  }, []);

  const addParticipant = () => {
    const v = participantInput.trim();
    if (!v || form.participants.includes(v)) return;
    set('participants', [...form.participants, v]);
    setParticipantInput('');
  };

  const removeParticipant = (p: string) =>
    set('participants', form.participants.filter(x => x !== p));

  const selectedSupplier = suppliers.find(s => s.id === form.supplierId) ?? null;
  const selectedItem = allItems.find(i => i.id === form.inventoryId) ?? null;

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth
      PaperProps={{ sx: { maxHeight: '90vh' } }}>
      <DialogTitle>
        {initialData ? 'Hizmet Kaydını Düzenle' : 'Yeni Hizmet Kaydı'}
      </DialogTitle>
      <DialogContent dividers>
        <Grid container spacing={2}>

          {/* Temel bilgiler */}
          <Grid size={{ xs: 12 }}>
            <Typography variant="caption" fontWeight={700} color="text.secondary" letterSpacing={0.8}>
              TEMEL BİLGİLER
            </Typography>
          </Grid>
          <Grid size={{ xs: 12, md: 8 }}>
            <TextField fullWidth size="small" label="Hizmet Adı *" value={form.name}
              onChange={e => set('name', e.target.value)} />
          </Grid>
          <Grid size={{ xs: 12, md: 4 }}>
            <TextField select fullWidth size="small" label="Kategori *" value={form.category}
              onChange={e => set('category', e.target.value as ServiceCategory)}>
              {(Object.entries(CATEGORY_META) as [ServiceCategory, typeof CATEGORY_META[ServiceCategory]][]).map(([k, v]) => (
                <MenuItem key={k} value={k}>{v.icon} {v.label}</MenuItem>
              ))}
            </TextField>
          </Grid>
          <Grid size={{ xs: 12 }}>
            <TextField fullWidth size="small" label="Açıklama" multiline rows={2}
              value={form.description} onChange={e => set('description', e.target.value)} />
          </Grid>

          <Grid size={{ xs: 12 }}><Divider /></Grid>

          {/* İlişkiler */}
          <Grid size={{ xs: 12 }}>
            <Typography variant="caption" fontWeight={700} color="text.secondary" letterSpacing={0.8}>
              İLİŞKİLER
            </Typography>
          </Grid>
          <Grid size={{ xs: 12, md: 6 }}>
            <Autocomplete
              options={suppliers} getOptionLabel={s => s.ad} value={selectedSupplier}
              onChange={(_, val) => {
                set('supplierId', val?.id ?? '');
                set('supplierName', val?.ad ?? '');
              }}
              renderInput={params => <TextField {...params} size="small" label="Tedarikçi" />}
            />
          </Grid>
          <Grid size={{ xs: 12, md: 6 }}>
            <Autocomplete
              options={allItems} getOptionLabel={i => i.name} value={selectedItem}
              onChange={(_, val) => {
                set('inventoryId', val?.id ?? '');
                set('inventoryName', val?.name ?? '');
              }}
              renderInput={params => <TextField {...params} size="small" label="İlgili Envanter" />}
            />
          </Grid>

          <Grid size={{ xs: 12 }}><Divider /></Grid>

          {/* Zamanlama */}
          <Grid size={{ xs: 12 }}>
            <Typography variant="caption" fontWeight={700} color="text.secondary" letterSpacing={0.8}>
              ZAMANLAMA & DURUM
            </Typography>
          </Grid>
          <Grid size={{ xs: 12, md: 4 }}>
            <TextField select fullWidth size="small" label="Durum *" value={form.status}
              onChange={e => set('status', e.target.value as ServiceStatus)}>
              {(Object.entries(STATUS_META) as [ServiceStatus, typeof STATUS_META[ServiceStatus]][]).map(([k, v]) => (
                <MenuItem key={k} value={k}>
                  <Chip label={v.label} size="small" color={v.color} sx={{ mr: 0, pointerEvents: 'none' }} />
                </MenuItem>
              ))}
            </TextField>
          </Grid>
          <Grid size={{ xs: 12, md: 8 }}>
            <Box>
              <Typography variant="caption" color="text.secondary" display="block" sx={{ mb: 0.5 }}>
                Sıklık *
              </Typography>
              <ToggleButtonGroup value={form.frequency} exclusive size="small"
                onChange={(_, val) => { if (val) set('frequency', val as ServiceFrequency); }}>
                {(Object.entries(FREQUENCY_META) as [ServiceFrequency, typeof FREQUENCY_META[ServiceFrequency]][]).map(([k, v]) => (
                  <ToggleButton key={k} value={k} sx={{ px: 2 }}>
                    <Box textAlign="center">
                      <Typography variant="body2" fontWeight={600}>{v.label}</Typography>
                      <Typography variant="caption" color="text.secondary" sx={{ display: { xs: 'none', sm: 'block' } }}>
                        {v.desc}
                      </Typography>
                    </Box>
                  </ToggleButton>
                ))}
              </ToggleButtonGroup>
            </Box>
          </Grid>
          <Grid size={{ xs: 12, md: 6 }}>
            <TextField fullWidth size="small" label="Başlangıç Tarihi" type="date"
              value={form.startDate} onChange={e => set('startDate', e.target.value)}
              InputLabelProps={{ shrink: true }} />
          </Grid>
          <Grid size={{ xs: 12, md: 6 }}>
            <TextField fullWidth size="small" label="Bitiş Tarihi" type="date"
              value={form.endDate} onChange={e => set('endDate', e.target.value)}
              InputLabelProps={{ shrink: true }} />
          </Grid>
          {form.frequency === 'Periodic' && (
            <>
              <Grid size={{ xs: 12, md: 6 }}>
                <TextField fullWidth size="small" label="Sonraki Tarih" type="date"
                  value={form.nextDate} onChange={e => set('nextDate', e.target.value)}
                  InputLabelProps={{ shrink: true }} />
              </Grid>
              <Grid size={{ xs: 12, md: 6 }}>
                <TextField fullWidth size="small" label="Periyot Aralığı"
                  placeholder="örn: 3 Ay, Yıllık, 6 Hafta"
                  value={form.periodInterval} onChange={e => set('periodInterval', e.target.value)} />
              </Grid>
            </>
          )}

          <Grid size={{ xs: 12 }}><Divider /></Grid>

          {/* Katılımcılar */}
          <Grid size={{ xs: 12 }}>
            <Typography variant="caption" fontWeight={700} color="text.secondary" letterSpacing={0.8}>
              KATILIMCILAR
            </Typography>
          </Grid>
          <Grid size={{ xs: 12 }}>
            <Stack direction="row" spacing={1}>
              <TextField
                size="small" label="Katılımcı Ekle" sx={{ flex: 1 }}
                value={participantInput}
                onChange={e => setParticipantInput(e.target.value)}
                onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addParticipant(); } }}
                placeholder="Ad Soyad / E-posta yazıp Enter"
              />
              <Button variant="outlined" size="small" onClick={addParticipant}
                startIcon={<PersonAddIcon />} sx={{ whiteSpace: 'nowrap' }}>
                Ekle
              </Button>
            </Stack>
            {form.participants.length > 0 && (
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.75, mt: 1.5,
                p: 1.5, border: '1px solid', borderColor: 'divider', borderRadius: 1, bgcolor: 'grey.50' }}>
                {form.participants.map(p => (
                  <Chip key={p} label={p} size="small" onDelete={() => removeParticipant(p)} />
                ))}
              </Box>
            )}
            {form.participants.length === 0 && (
              <Typography variant="caption" color="text.disabled" sx={{ display: 'block', mt: 0.5 }}>
                Henüz katılımcı eklenmedi
              </Typography>
            )}
          </Grid>

          <Grid size={{ xs: 12 }}><Divider /></Grid>

          {/* Maliyet */}
          <Grid size={{ xs: 12 }}>
            <Typography variant="caption" fontWeight={700} color="text.secondary" letterSpacing={0.8}>
              MALİYET & NOTLAR
            </Typography>
          </Grid>
          <Grid size={{ xs: 12, md: 8 }}>
            <TextField fullWidth size="small" label="Maliyet"
              value={form.cost} onChange={e => set('cost', e.target.value)}
              placeholder="0.00" />
          </Grid>
          <Grid size={{ xs: 12, md: 4 }}>
            <TextField select fullWidth size="small" label="Para Birimi" value={form.currency}
              onChange={e => set('currency', e.target.value)}>
              {CURRENCIES.map(c => <MenuItem key={c} value={c}>{c}</MenuItem>)}
            </TextField>
          </Grid>
          <Grid size={{ xs: 12 }}>
            <TextField fullWidth size="small" label="Notlar" multiline rows={2}
              value={form.notes} onChange={e => set('notes', e.target.value)} />
          </Grid>
        </Grid>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>İptal</Button>
        <Button variant="contained" onClick={() => { if (form.name.trim()) { onSubmit(form); onClose(); } }}
          disabled={!form.name.trim()}>
          {initialData ? 'Güncelle' : 'Kaydet'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}

/* ── Main Page ───────────────────────────────────────────── */

const PAGE_SIZE_OPTIONS = [10, 25, 50];

export default function ServicesPage() {
  const { records, allRecords, filters, setFilters, addRecord, updateRecord, deleteRecord } = useServices();
  const { allSuppliers } = useSuppliers();
  const { allItems } = useInventory();
  const [formOpen, setFormOpen] = useState(false);
  const [editRecord, setEditRecord] = useState<ServiceRecord | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  // Reset page when filters change
  useEffect(() => { setPage(0); }, [filters]);

  const summary = useMemo(() => ({
    active:    allRecords.filter(r => r.status === 'Active').length,
    planned:   allRecords.filter(r => r.status === 'Planned').length,
    completed: allRecords.filter(r => r.status === 'Completed').length,
    total:     allRecords.length,
  }), [allRecords]);

  const pagedRecords = useMemo(
    () => records.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage),
    [records, page, rowsPerPage]
  );

  const handleChangePage = (_: unknown, newPage: number) => setPage(newPage);
  const handleChangeRowsPerPage = (e: React.ChangeEvent<HTMLInputElement>) => {
    setRowsPerPage(parseInt(e.target.value, 10));
    setPage(0);
  };

  return (
    <Box>
      <PageHeader
        title="Hizmet Yönetimi"
        subtitle={`${records.length} kayıt`}
        actionLabel="Yeni Kayıt"
        onAction={() => { setEditRecord(null); setFormOpen(true); }}
      />

      {/* Summary cards */}
      <Grid container spacing={2} sx={{ mb: 2 }}>
        {([
          { label: 'Aktif',      count: summary.active,    color: 'success.main' },
          { label: 'Planlandı',  count: summary.planned,   color: 'info.main' },
          { label: 'Tamamlandı', count: summary.completed, color: 'text.secondary' },
          { label: 'Toplam',     count: summary.total,     color: 'text.primary' },
        ] as const).map(s => (
          <Grid key={s.label} size={{ xs: 6, sm: 3 }}>
            <Paper variant="outlined" sx={{ px: 2, py: 1.5, textAlign: 'center' }}>
              <Typography variant="h4" fontWeight={700} color={s.color}>{s.count}</Typography>
              <Typography variant="caption" color="text.secondary">{s.label}</Typography>
            </Paper>
          </Grid>
        ))}
      </Grid>

      {/* Filters */}
      <Card sx={{ p: 2, mb: 2 }}>
        <Grid container spacing={2} alignItems="center">
          <Grid size={{ xs: 12, md: 4 }}>
            <TextField fullWidth size="small" label="Ara..." value={filters.search}
              onChange={e => setFilters({ search: e.target.value })} />
          </Grid>
          <Grid size={{ xs: 6, md: 2 }}>
            <TextField select fullWidth size="small" label="Kategori" value={filters.category}
              onChange={e => setFilters({ category: e.target.value as never })}>
              <MenuItem value="">Tümü</MenuItem>
              {(Object.entries(CATEGORY_META) as [ServiceCategory, typeof CATEGORY_META[ServiceCategory]][]).map(([k, v]) => (
                <MenuItem key={k} value={k}>{v.icon} {v.label}</MenuItem>
              ))}
            </TextField>
          </Grid>
          <Grid size={{ xs: 6, md: 2 }}>
            <TextField select fullWidth size="small" label="Durum" value={filters.status}
              onChange={e => setFilters({ status: e.target.value as never })}>
              <MenuItem value="">Tümü</MenuItem>
              {(Object.entries(STATUS_META) as [ServiceStatus, typeof STATUS_META[ServiceStatus]][]).map(([k, v]) => (
                <MenuItem key={k} value={k}>{v.label}</MenuItem>
              ))}
            </TextField>
          </Grid>
          <Grid size={{ xs: 12, md: 3 }}>
            <TextField select fullWidth size="small" label="Tedarikçi" value={filters.supplierId}
              onChange={e => setFilters({ supplierId: e.target.value })}>
              <MenuItem value="">Tümü</MenuItem>
              {allSuppliers.map(s => <MenuItem key={s.id} value={s.id}>{s.ad}</MenuItem>)}
            </TextField>
          </Grid>
          <Grid size={{ xs: 12, md: 1 }} sx={{ display: 'flex', justifyContent: 'flex-end' }}>
            <Tooltip title="CSV olarak dışa aktar">
              <span>
                <Button variant="outlined" size="small" startIcon={<DownloadIcon />}
                  onClick={() => exportCSV(records)} disabled={records.length === 0}>
                  CSV
                </Button>
              </span>
            </Tooltip>
          </Grid>
        </Grid>
      </Card>

      {/* Table */}
      <Card>
        <TableContainer>
          <Table size="small">
            <TableHead>
              <TableRow sx={{ bgcolor: 'grey.50' }}>
                <TableCell sx={{ fontWeight: 700 }}>Hizmet</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Tedarikçi</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>İlgili Envanter</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Sıklık</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Başlangıç / Bitiş</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Katılımcılar</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Maliyet</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Durum</TableCell>
                <TableCell sx={{ fontWeight: 700 }} width={80}>İşlemler</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {pagedRecords.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={9} align="center" sx={{ py: 5 }}>
                    <Typography variant="body2" color="text.secondary" gutterBottom>
                      {records.length === 0 ? 'Henüz kayıt eklenmedi.' : 'Filtreye uyan kayıt bulunamadı.'}
                    </Typography>
                    {records.length === 0 && (
                      <Button variant="outlined" size="small" startIcon={<AddIcon />}
                        onClick={() => { setEditRecord(null); setFormOpen(true); }}>
                        İlk Kaydı Ekle
                      </Button>
                    )}
                  </TableCell>
                </TableRow>
              ) : (
                pagedRecords.map(record => {
                  const cat = CATEGORY_META[record.category];
                  const freq = FREQUENCY_META[record.frequency];
                  const stat = STATUS_META[record.status];
                  return (
                    <TableRow key={record.id} hover>
                      <TableCell sx={{ maxWidth: 200 }}>
                        <Typography variant="body2" fontWeight={600}>{record.name}</Typography>
                        <Chip label={`${cat.icon} ${cat.label}`} size="small" color={cat.color}
                          variant="outlined" sx={{ mt: 0.25, height: 18, fontSize: '0.68rem' }} />
                        {record.description && (
                          <Typography variant="caption" color="text.secondary"
                            sx={{ display: 'block', mt: 0.25, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: 180 }}>
                            {record.description}
                          </Typography>
                        )}
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2">{record.supplierName || '—'}</Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2">{record.inventoryName || '—'}</Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" fontWeight={500}>{freq.label}</Typography>
                        {record.frequency === 'Periodic' && record.periodInterval && (
                          <Typography variant="caption" color="text.secondary" display="block">
                            {record.periodInterval}
                          </Typography>
                        )}
                        {record.frequency === 'Periodic' && record.nextDate && (
                          <Typography variant="caption" color="primary.main" display="block">
                            Sonraki: {record.nextDate}
                          </Typography>
                        )}
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2">{record.startDate || '—'}</Typography>
                        {record.endDate && (
                          <Typography variant="caption" color="text.secondary" display="block">
                            → {record.endDate}
                          </Typography>
                        )}
                      </TableCell>
                      <TableCell sx={{ maxWidth: 160 }}>
                        {(record.participants ?? []).length > 0 ? (
                          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                            {record.participants.slice(0, 3).map(p => (
                              <Chip key={p} label={p} size="small" variant="outlined"
                                sx={{ maxWidth: 100, fontSize: '0.68rem' }} />
                            ))}
                            {record.participants.length > 3 && (
                              <Chip label={`+${record.participants.length - 3}`} size="small"
                                sx={{ fontSize: '0.68rem' }} />
                            )}
                          </Box>
                        ) : (
                          <Typography variant="caption" color="text.disabled">—</Typography>
                        )}
                      </TableCell>
                      <TableCell>
                        {record.cost ? (
                          <Typography variant="body2" fontWeight={500}>
                            {record.cost} <Typography component="span" variant="caption" color="text.secondary">{record.currency}</Typography>
                          </Typography>
                        ) : (
                          <Typography variant="caption" color="text.disabled">—</Typography>
                        )}
                      </TableCell>
                      <TableCell>
                        <Chip label={stat.label} size="small" color={stat.color} />
                      </TableCell>
                      <TableCell>
                        <Tooltip title="Düzenle">
                          <IconButton size="small" onClick={() => { setEditRecord(record); setFormOpen(true); }}>
                            <EditIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Sil">
                          <IconButton size="small" color="error" onClick={() => setDeleteId(record.id)}>
                            <DeleteIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </TableContainer>
        <TablePagination
          component="div"
          count={records.length}
          page={page}
          onPageChange={handleChangePage}
          rowsPerPage={rowsPerPage}
          onRowsPerPageChange={handleChangeRowsPerPage}
          rowsPerPageOptions={PAGE_SIZE_OPTIONS}
          labelRowsPerPage="Sayfa başına:"
          labelDisplayedRows={({ from, to, count }) => `${from}–${to} / ${count}`}
        />
      </Card>

      <ServiceFormDialog
        open={formOpen}
        onClose={() => setFormOpen(false)}
        onSubmit={data => {
          if (editRecord) updateRecord(editRecord.id, data);
          else addRecord(data);
        }}
        initialData={editRecord}
        suppliers={allSuppliers}
        allItems={allItems}
      />

      <ConfirmDialog
        open={!!deleteId}
        title="Kaydı Sil"
        message="Bu hizmet kaydını silmek istediğinizden emin misiniz?"
        onConfirm={() => { if (deleteId) deleteRecord(deleteId); setDeleteId(null); }}
        onCancel={() => setDeleteId(null)}
      />
    </Box>
  );
}
