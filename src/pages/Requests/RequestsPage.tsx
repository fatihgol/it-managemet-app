import { useState } from 'react';
import {
  Box, Card, TextField, MenuItem, Grid, Typography, Chip, Table, TableHead,
  TableBody, TableRow, TableCell, IconButton, Tooltip, TablePagination, Button,
} from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import CategoryIcon from '@mui/icons-material/Category';
import MenuBookIcon from '@mui/icons-material/MenuBook';
import ChangeCircleIcon from '@mui/icons-material/ChangeCircle';
import AccountTreeIcon from '@mui/icons-material/AccountTree';
import { useNavigate } from 'react-router-dom';
import { useRequests } from '../../hooks/useRequests';
import type { ServiceRequest } from '../../types/request.types';
import PageHeader from '../../components/layout/PageHeader';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import { REQUEST_STATUSES, REQUEST_PRIORITIES, REQUEST_STATUS_COLORS, REQUEST_PRIORITY_COLORS } from '../../utils/constants';
import RequestFormDialog from './RequestFormDialog';

export default function RequestsPage() {
  const navigate = useNavigate();
  const { requests, allRequests, categories, filters, setFilters, deleteRequest, updateRequest } = useRequests();
  const [formOpen, setFormOpen] = useState(false);
  const [editRequest, setEditRequest] = useState<ServiceRequest | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(25);

  const newCount = allRequests.filter(r => r.status === 'Yeni').length;
  const approvalCount = allRequests.filter(r => r.status === 'Onay Bekliyor').length;
  const inProgressCount = allRequests.filter(r => r.status === 'İşlemde').length;
  const completedCount = allRequests.filter(r => r.status === 'Tamamlandı').length;

  const pagedRequests = requests.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);

  const isSlaBreached = (slaDeadline: string) => {
    if (!slaDeadline) return false;
    return new Date(slaDeadline) < new Date();
  };

  return (
    <Box>
      <PageHeader
        title="Talep Yönetimi"
        subtitle={`${requests.length} talep listeleniyor`}
        actionLabel="Yeni Talep"
        onAction={() => { setEditRequest(null); setFormOpen(true); }}
      />

      {/* Özet kartlar */}
      <Grid container spacing={2} sx={{ mb: 2 }}>
        {[
          { label: 'Yeni', value: newCount, color: 'info.main' },
          { label: 'Onay Bekleyen', value: approvalCount, color: 'warning.main' },
          { label: 'İşlemde', value: inProgressCount, color: 'primary.main' },
          { label: 'Tamamlanan', value: completedCount, color: 'success.main' },
        ].map(card => (
          <Grid key={card.label} size={{ xs: 6, md: 3 }}>
            <Card sx={{ p: 2, textAlign: 'center' }}>
              <Typography variant="h4" fontWeight={700} color={card.color}>{card.value}</Typography>
              <Typography variant="body2" color="text.secondary">{card.label}</Typography>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* Eylem butonları */}
      <Box sx={{ display: 'flex', gap: 2, mb: 2 }}>
        <Button variant="outlined" startIcon={<MenuBookIcon />}
          onClick={() => navigate('/talepler/katalog')}>
          Talep Kataloğu
        </Button>
        <Button variant="outlined" startIcon={<CategoryIcon />}
          onClick={() => navigate('/talepler/kategoriler')}>
          Kategori Yönetimi
        </Button>
      </Box>

      {/* Filtreler */}
      <Card sx={{ p: 2, mb: 2 }}>
        <Grid container spacing={2}>
          <Grid size={{ xs: 12, md: 4 }}>
            <TextField fullWidth size="small" label="Ara..." value={filters.search}
              onChange={e => { setFilters({ search: e.target.value }); setPage(0); }} />
          </Grid>
          <Grid size={{ xs: 12, md: 3 }}>
            <TextField select fullWidth size="small" label="Kategori" value={filters.categoryId}
              onChange={e => { setFilters({ categoryId: e.target.value }); setPage(0); }}>
              <MenuItem value="">Tümü</MenuItem>
              {categories.filter(c => c.active).map(c => (
                <MenuItem key={c.id} value={c.id}>{c.icon} {c.name}</MenuItem>
              ))}
            </TextField>
          </Grid>
          <Grid size={{ xs: 12, md: 2 }}>
            <TextField select fullWidth size="small" label="Durum" value={filters.status}
              onChange={e => { setFilters({ status: e.target.value as never }); setPage(0); }}>
              <MenuItem value="">Tümü</MenuItem>
              {REQUEST_STATUSES.map(s => <MenuItem key={s} value={s}>{s}</MenuItem>)}
            </TextField>
          </Grid>
          <Grid size={{ xs: 12, md: 2 }}>
            <TextField select fullWidth size="small" label="Öncelik" value={filters.priority}
              onChange={e => { setFilters({ priority: e.target.value as never }); setPage(0); }}>
              <MenuItem value="">Tümü</MenuItem>
              {REQUEST_PRIORITIES.map(p => <MenuItem key={p} value={p}>{p}</MenuItem>)}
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
              <TableCell sx={{ fontWeight: 700 }}>Başlık</TableCell>
              <TableCell sx={{ fontWeight: 700 }}>Kategori</TableCell>
              <TableCell sx={{ fontWeight: 700 }}>Talep Eden</TableCell>
              <TableCell sx={{ fontWeight: 700 }}>Öncelik</TableCell>
              <TableCell sx={{ fontWeight: 700 }}>SLA</TableCell>
              <TableCell sx={{ fontWeight: 700 }}>Durum</TableCell>
              <TableCell sx={{ fontWeight: 700 }}>Tarih</TableCell>
              <TableCell sx={{ fontWeight: 700 }} width={130}>İşlemler</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {pagedRequests.map(req => (
              <TableRow
                key={req.id}
                hover
                sx={{ cursor: 'pointer' }}
                onClick={() => navigate(`/talepler/${req.id}`)}
              >
                <TableCell>
                  <Typography variant="body2" fontWeight={700} color="primary.main">
                    {req.requestNo}
                  </Typography>
                </TableCell>
                <TableCell>
                  <Typography variant="body2" sx={{ maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {req.title}
                  </Typography>
                </TableCell>
                <TableCell>
                  <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap' }}>
                    <Chip label={req.categoryName} size="small" variant="outlined" />
                    {req.subCategoryName && (
                      <Chip label={req.subCategoryName} size="small" />
                    )}
                  </Box>
                </TableCell>
                <TableCell>
                  <Typography variant="body2">{req.requesterName}</Typography>
                  <Typography variant="caption" color="text.secondary">{req.requesterDepartment}</Typography>
                </TableCell>
                <TableCell>
                  <Chip label={req.priority} color={REQUEST_PRIORITY_COLORS[req.priority]} size="small" />
                </TableCell>
                <TableCell>
                  {req.slaDeadline ? (
                    <Typography variant="body2"
                      color={isSlaBreached(req.slaDeadline) ? 'error.main' : 'text.primary'}>
                      {new Date(req.slaDeadline).toLocaleDateString('tr-TR')}
                    </Typography>
                  ) : <Typography variant="body2" color="text.secondary">—</Typography>}
                </TableCell>
                <TableCell>
                  <Chip label={req.status} color={REQUEST_STATUS_COLORS[req.status]} size="small" />
                </TableCell>
                <TableCell>
                  <Typography variant="body2">
                    {new Date(req.createdAt).toLocaleDateString('tr-TR')}
                  </Typography>
                </TableCell>
                <TableCell onClick={e => e.stopPropagation()}>
                  <Tooltip title="Değişiklik Talebi Oluştur">
                    <IconButton size="small" color="info"
                      onClick={() => navigate('/degisiklik-yonetimi', { state: { fromRequestId: req.id, fromRequestNo: req.requestNo } })}>
                      <ChangeCircleIcon fontSize="small" />
                    </IconButton>
                  </Tooltip>
                  <Tooltip title="Projeye Dönüştür">
                    <IconButton size="small" color="success"
                      onClick={() => navigate('/projeler', { state: { fromRequestId: req.id, fromRequestNo: req.requestNo } })}>
                      <AccountTreeIcon fontSize="small" />
                    </IconButton>
                  </Tooltip>
                  <Tooltip title="Düzenle">
                    <IconButton size="small" onClick={() => { setEditRequest(req); setFormOpen(true); }}>
                      <EditIcon fontSize="small" />
                    </IconButton>
                  </Tooltip>
                  <Tooltip title="Sil">
                    <IconButton size="small" color="error" onClick={() => setDeleteId(req.id)}>
                      <DeleteIcon fontSize="small" />
                    </IconButton>
                  </Tooltip>
                </TableCell>
              </TableRow>
            ))}
            {pagedRequests.length === 0 && (
              <TableRow>
                <TableCell colSpan={9} align="center" sx={{ py: 4 }}>
                  <Typography color="text.secondary">Kayıt bulunamadı</Typography>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
        <TablePagination
          component="div"
          count={requests.length}
          page={page}
          onPageChange={(_, p) => setPage(p)}
          rowsPerPage={rowsPerPage}
          onRowsPerPageChange={e => { setRowsPerPage(parseInt(e.target.value, 10)); setPage(0); }}
          rowsPerPageOptions={[10, 25, 50]}
          labelRowsPerPage="Sayfa başına:"
          labelDisplayedRows={({ from, to, count }) => `${from}-${to} / ${count}`}
        />
      </Card>

      <RequestFormDialog
        open={formOpen}
        onClose={() => setFormOpen(false)}
        initialData={editRequest}
      />

      <ConfirmDialog
        open={!!deleteId}
        title="Talebi Sil"
        message="Bu talebi silmek istediğinizden emin misiniz?"
        onConfirm={() => { if (deleteId) deleteRequest(deleteId); setDeleteId(null); }}
        onCancel={() => setDeleteId(null)}
      />
    </Box>
  );

  void updateRequest;
}
