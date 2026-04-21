import { useState } from 'react';
import {
  Box,
  Card,
  TextField,
  MenuItem,
  Grid,
  Typography,
  IconButton,
  Tooltip,
  Chip,
  Button,
} from '@mui/material';
import { DataGrid } from '@mui/x-data-grid';
import type { GridColDef } from '@mui/x-data-grid';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';
import { useNavigate } from 'react-router-dom';
import { useChangeRequests } from '../../hooks/useChangeRequests';
import { useInventory } from '../../hooks/useInventory';
import type { ChangeRequest } from '../../types/changeRequest.types';
import type { ChangeStatus } from '../../types/common.types';
import PageHeader from '../../components/layout/PageHeader';
import { ChangeStatusChip, PriorityChip } from '../../components/common/StatusChip';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import ChangeForm from './ChangeForm';
import { CHANGE_STATUSES, CHANGE_TYPES, PRIORITIES, STATUS_COLORS } from '../../utils/constants';
import { formatDate } from '../../utils/dateUtils';

export default function ChangeManagementPage() {
  const navigate = useNavigate();
  const { requests, filters, setFilters, addRequest, updateRequest, deleteRequest } = useChangeRequests();
  const { allItems } = useInventory();
  const [formOpen, setFormOpen] = useState(false);
  const [editRequest, setEditRequest] = useState<ChangeRequest | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const columns: GridColDef[] = [
    {
      field: 'changeNo', headerName: 'No', width: 140,
      renderCell: (params) => (
        <Typography variant="body2" fontWeight={700} color="primary.main" sx={{ cursor: 'pointer' }}
          onClick={() => navigate(`/degisiklik-yonetimi/${params.row.id}`)}>
          {params.value}
        </Typography>
      ),
    },
    {
      field: 'baslik', headerName: 'Başlık', flex: 2, minWidth: 220,
      renderCell: (params) => (
        <Typography variant="body2" sx={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
          {params.value}
        </Typography>
      ),
    },
    {
      field: 'degisiklikTipi', headerName: 'Tip', width: 100,
      renderCell: (params) => <Chip label={params.value} size="small" variant="outlined" />,
    },
    {
      field: 'oncelik', headerName: 'Öncelik', width: 100,
      renderCell: (params) => <PriorityChip priority={params.value} />,
    },
    {
      field: 'durum', headerName: 'Durum', width: 150,
      renderCell: (params) => <ChangeStatusChip status={params.value} />,
    },
    {
      field: 'etkilenenSistemlerAd', headerName: 'Etkilenen Sistemler', flex: 1.5, minWidth: 180,
      renderCell: (params) => (
        <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap' }}>
          {(params.value as string[]).slice(0, 2).map((s: string) => (
            <Chip key={s} label={s} size="small" />
          ))}
          {(params.value as string[]).length > 2 && (
            <Chip label={`+${(params.value as string[]).length - 2}`} size="small" />
          )}
        </Box>
      ),
    },
    { field: 'talepEden', headerName: 'Talep Eden', flex: 1, minWidth: 130 },
    {
      field: 'talepTarihi', headerName: 'Tarih', width: 100,
      renderCell: (params) => <Typography variant="body2">{formatDate(params.value)}</Typography>,
    },
    {
      field: 'actions', headerName: 'İşlemler', width: 120, sortable: false,
      renderCell: (params) => (
        <Box>
          <Tooltip title="Görüntüle">
            <IconButton size="small" onClick={() => navigate(`/degisiklik-yonetimi/${params.row.id}`)}>
              <OpenInNewIcon fontSize="small" />
            </IconButton>
          </Tooltip>
          <Tooltip title="Düzenle">
            <IconButton size="small" onClick={() => { setEditRequest(params.row); setFormOpen(true); }}>
              <EditIcon fontSize="small" />
            </IconButton>
          </Tooltip>
          <Tooltip title="Sil">
            <IconButton size="small" color="error" onClick={() => setDeleteId(params.row.id)}>
              <DeleteIcon fontSize="small" />
            </IconButton>
          </Tooltip>
        </Box>
      ),
    },
  ];

  return (
    <Box>
      <PageHeader
        title="Değişiklik Yönetimi"
        subtitle={`${requests.length} talep listeleniyor`}
        actionLabel="Yeni Değişiklik Talebi"
        onAction={() => { setEditRequest(null); setFormOpen(true); }}
      />

      {/* Status filter chips */}
      <Box sx={{ mb: 2, display: 'flex', gap: 1, flexWrap: 'wrap' }}>
        <Button
          size="small"
          variant={filters.durum === '' ? 'contained' : 'outlined'}
          onClick={() => setFilters({ durum: '' })}
        >
          Tümü
        </Button>
        {CHANGE_STATUSES.map((s) => (
          <Button
            key={s}
            size="small"
            variant={filters.durum === s ? 'contained' : 'outlined'}
            color={STATUS_COLORS[s] === 'default' ? 'inherit' : STATUS_COLORS[s]}
            onClick={() => setFilters({ durum: s as ChangeStatus })}
          >
            {s}
          </Button>
        ))}
      </Box>

      <Card sx={{ p: 2, mb: 2 }}>
        <Grid container spacing={2} alignItems="center">
          <Grid size={{ xs: 12, md: 5 }}>
            <TextField fullWidth size="small" label="Ara..." value={filters.search}
              onChange={(e) => setFilters({ search: e.target.value })} />
          </Grid>
          <Grid size={{ xs: 6, md: 3 }}>
            <TextField select fullWidth size="small" label="Tip" value={filters.degisiklikTipi}
              onChange={(e) => setFilters({ degisiklikTipi: e.target.value as never })}>
              <MenuItem value="">Tümü</MenuItem>
              {CHANGE_TYPES.map((t) => <MenuItem key={t} value={t}>{t}</MenuItem>)}
            </TextField>
          </Grid>
          <Grid size={{ xs: 6, md: 3 }}>
            <TextField select fullWidth size="small" label="Öncelik" value={filters.oncelik}
              onChange={(e) => setFilters({ oncelik: e.target.value as never })}>
              <MenuItem value="">Tümü</MenuItem>
              {PRIORITIES.map((p) => <MenuItem key={p} value={p}>{p}</MenuItem>)}
            </TextField>
          </Grid>
        </Grid>
      </Card>

      <Card>
        <DataGrid
          rows={requests}
          columns={columns}
          autoHeight
          initialState={{ pagination: { paginationModel: { pageSize: 25 } } }}
          pageSizeOptions={[10, 25, 50]}
          sx={{ minHeight: 400 }}
        />
      </Card>

      <ChangeForm
        open={formOpen}
        onClose={() => setFormOpen(false)}
        onSubmit={(data) => {
          if (editRequest) updateRequest(editRequest.id, data);
          else addRequest(data);
        }}
        initialData={editRequest}
        inventoryItems={allItems}
      />

      <ConfirmDialog
        open={!!deleteId}
        title="Talebi Sil"
        message="Bu değişiklik talebini silmek istediğinizden emin misiniz?"
        onConfirm={() => { if (deleteId) deleteRequest(deleteId); setDeleteId(null); }}
        onCancel={() => setDeleteId(null)}
      />
    </Box>
  );
}
