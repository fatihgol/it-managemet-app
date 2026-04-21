import { useState } from 'react';
import {
  Box, Card, TextField, MenuItem, Grid, Typography, Chip, Table, TableHead,
  TableBody, TableRow, TableCell, IconButton, Tooltip, ToggleButtonGroup,
  ToggleButton, TablePagination, Button,
} from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import AddIcon from '@mui/icons-material/Add';
import ReportProblemIcon from '@mui/icons-material/ReportProblem';
import { useNavigate } from 'react-router-dom';
import { useIncidents } from '../../hooks/useIncidents';
import { useInventory } from '../../hooks/useInventory';
import type { IncidentRecord } from '../../types/incident.types';
import PageHeader from '../../components/layout/PageHeader';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import {
  INCIDENT_CATEGORIES, INCIDENT_STATUSES, INCIDENT_PRIORITIES,
  INCIDENT_STATUS_COLORS, INCIDENT_TYPE_COLORS, PRIORITY_COLORS,
} from '../../utils/constants';
import IncidentFormDialog from './IncidentFormDialog';

export default function IncidentsPage() {
  const navigate = useNavigate();
  const { records, allRecords, filters, setFilters, deleteIncident } = useIncidents();
  const { items: inventoryItems } = useInventory();
  const [formOpen, setFormOpen] = useState(false);
  const [editRecord, setEditRecord] = useState<IncidentRecord | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(25);

  const newCount = allRecords.filter(r => r.recordType === 'Olay' && r.status === 'Yeni').length;
  const problemCount = allRecords.filter(r => r.recordType === 'Problem' && !['Kapatıldı'].includes(r.status)).length;
  const knownErrorCount = allRecords.filter(r => r.recordType === 'Bilinen Hata' && !['Kapatıldı'].includes(r.status)).length;
  const resolvedToday = allRecords.filter(r => {
    if (!r.resolvedAt) return false;
    const today = new Date().toDateString();
    return new Date(r.resolvedAt).toDateString() === today;
  }).length;

  const pagedRecords = records.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);

  return (
    <Box>
      <PageHeader
        title="Olaylar & Problemler"
        subtitle={`${records.length} kayıt listeleniyor`}
        actionLabel="Yeni Kayıt (Admin)"
        onAction={() => { setEditRecord(null); setFormOpen(true); }}
      />

      {/* Özet kartlar */}
      <Grid container spacing={2} sx={{ mb: 2 }}>
        {[
          { label: 'Yeni Olaylar', value: newCount, color: 'error.main' },
          { label: 'Açık Problemler', value: problemCount, color: 'warning.main' },
          { label: 'Bilinen Hatalar', value: knownErrorCount, color: 'secondary.main' },
          { label: 'Bugün Çözülen', value: resolvedToday, color: 'success.main' },
        ].map(card => (
          <Grid key={card.label} size={{ xs: 6, md: 3 }}>
            <Card sx={{ p: 2, textAlign: 'center' }}>
              <Typography variant="h4" fontWeight={700} color={card.color}>{card.value}</Typography>
              <Typography variant="body2" color="text.secondary">{card.label}</Typography>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* Bildirim butonu */}
      <Box sx={{ mb: 2 }}>
        <Button
          variant="outlined"
          color="error"
          startIcon={<ReportProblemIcon />}
          onClick={() => navigate('/olaylar/bildir')}
        >
          Yeni Olay Bildir (Kullanıcı Formu)
        </Button>
      </Box>

      {/* Filtreler */}
      <Card sx={{ p: 2, mb: 2 }}>
        <Box sx={{ mb: 1.5 }}>
          <ToggleButtonGroup
            size="small"
            value={filters.recordType}
            exclusive
            onChange={(_, v) => { setFilters({ recordType: v ?? '' }); setPage(0); }}
          >
            <ToggleButton value="">Tümü</ToggleButton>
            <ToggleButton value="Olay" sx={{ color: 'error.main' }}>Olay</ToggleButton>
            <ToggleButton value="Problem" sx={{ color: 'warning.main' }}>Problem</ToggleButton>
            <ToggleButton value="Bilinen Hata" sx={{ color: 'secondary.main' }}>Bilinen Hata</ToggleButton>
          </ToggleButtonGroup>
        </Box>
        <Box sx={{ mb: 1.5, display: 'flex', gap: 1, flexWrap: 'wrap' }}>
          {INCIDENT_STATUSES.map(s => (
            <Chip
              key={s}
              label={s}
              size="small"
              color={filters.status === s ? INCIDENT_STATUS_COLORS[s] : 'default'}
              variant={filters.status === s ? 'filled' : 'outlined'}
              onClick={() => { setFilters({ status: filters.status === s ? '' : s }); setPage(0); }}
              sx={{ cursor: 'pointer' }}
            />
          ))}
        </Box>
        <Grid container spacing={2}>
          <Grid size={{ xs: 12, md: 4 }}>
            <TextField fullWidth size="small" label="Ara..." value={filters.search}
              onChange={e => { setFilters({ search: e.target.value }); setPage(0); }} />
          </Grid>
          <Grid size={{ xs: 12, md: 2 }}>
            <TextField select fullWidth size="small" label="Kategori" value={filters.category}
              onChange={e => { setFilters({ category: e.target.value as never }); setPage(0); }}>
              <MenuItem value="">Tümü</MenuItem>
              {INCIDENT_CATEGORIES.map(c => <MenuItem key={c} value={c}>{c}</MenuItem>)}
            </TextField>
          </Grid>
          <Grid size={{ xs: 12, md: 2 }}>
            <TextField select fullWidth size="small" label="Öncelik" value={filters.priority}
              onChange={e => { setFilters({ priority: e.target.value as never }); setPage(0); }}>
              <MenuItem value="">Tümü</MenuItem>
              {INCIDENT_PRIORITIES.map(p => <MenuItem key={p} value={p}>{p}</MenuItem>)}
            </TextField>
          </Grid>
          <Grid size={{ xs: 12, md: 4 }}>
            <TextField select fullWidth size="small" label="Sistem/Envanter" value={filters.inventoryId}
              onChange={e => { setFilters({ inventoryId: e.target.value }); setPage(0); }}>
              <MenuItem value="">Tümü</MenuItem>
              {inventoryItems.map(i => <MenuItem key={i.id} value={i.id}>{i.name}</MenuItem>)}
            </TextField>
          </Grid>
        </Grid>
      </Card>

      {/* Tablo */}
      <Card>
        <Table size="small">
          <TableHead>
            <TableRow sx={{ bgcolor: 'grey.50' }}>
              <TableCell sx={{ fontWeight: 700 }}>No</TableCell>
              <TableCell sx={{ fontWeight: 700 }}>Tip</TableCell>
              <TableCell sx={{ fontWeight: 700 }}>Başlık</TableCell>
              <TableCell sx={{ fontWeight: 700 }}>Kategori</TableCell>
              <TableCell sx={{ fontWeight: 700 }}>Öncelik</TableCell>
              <TableCell sx={{ fontWeight: 700 }}>Sistem</TableCell>
              <TableCell sx={{ fontWeight: 700 }}>Bildiren</TableCell>
              <TableCell sx={{ fontWeight: 700 }}>Tarih</TableCell>
              <TableCell sx={{ fontWeight: 700 }}>Durum</TableCell>
              <TableCell sx={{ fontWeight: 700 }} width={90}>İşlemler</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {pagedRecords.map(record => (
              <TableRow
                key={record.id}
                hover
                sx={{ cursor: 'pointer' }}
                onClick={() => navigate(`/olaylar/${record.id}`)}
              >
                <TableCell>
                  <Typography
                    variant="body2"
                    fontWeight={700}
                    color={`${INCIDENT_TYPE_COLORS[record.recordType]}.main`}
                  >
                    {record.incidentNo}
                  </Typography>
                </TableCell>
                <TableCell>
                  <Chip
                    label={record.recordType}
                    color={INCIDENT_TYPE_COLORS[record.recordType]}
                    size="small"
                  />
                </TableCell>
                <TableCell>
                  <Typography variant="body2" sx={{ maxWidth: 220, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {record.title}
                  </Typography>
                </TableCell>
                <TableCell>
                  <Chip label={record.category} size="small" variant="outlined" />
                </TableCell>
                <TableCell>
                  <Chip label={record.priority} color={PRIORITY_COLORS[record.priority]} size="small" />
                </TableCell>
                <TableCell>
                  <Typography variant="body2">{record.inventoryName || '—'}</Typography>
                </TableCell>
                <TableCell>
                  <Typography variant="body2">{record.reporterName || '—'}</Typography>
                </TableCell>
                <TableCell>
                  <Typography variant="body2">
                    {new Date(record.createdAt).toLocaleDateString('tr-TR')}
                  </Typography>
                </TableCell>
                <TableCell>
                  <Chip label={record.status} color={INCIDENT_STATUS_COLORS[record.status]} size="small" />
                </TableCell>
                <TableCell onClick={e => e.stopPropagation()}>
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
            ))}
            {pagedRecords.length === 0 && (
              <TableRow>
                <TableCell colSpan={10} align="center" sx={{ py: 4 }}>
                  <Typography color="text.secondary">Kayıt bulunamadı</Typography>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
        <TablePagination
          component="div"
          count={records.length}
          page={page}
          onPageChange={(_, p) => setPage(p)}
          rowsPerPage={rowsPerPage}
          onRowsPerPageChange={e => { setRowsPerPage(parseInt(e.target.value, 10)); setPage(0); }}
          rowsPerPageOptions={[10, 25, 50]}
          labelRowsPerPage="Sayfa başına:"
          labelDisplayedRows={({ from, to, count }) => `${from}-${to} / ${count}`}
        />
      </Card>

      <IncidentFormDialog
        open={formOpen}
        onClose={() => setFormOpen(false)}
        initialData={editRecord}
      />

      <ConfirmDialog
        open={!!deleteId}
        title="Kaydı Sil"
        message="Bu kaydı silmek istediğinizden emin misiniz?"
        onConfirm={() => { if (deleteId) deleteIncident(deleteId); setDeleteId(null); }}
        onCancel={() => setDeleteId(null)}
      />
    </Box>
  );
}

// Placeholder AddIcon export kullanımı için
void AddIcon;
