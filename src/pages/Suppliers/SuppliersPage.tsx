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
  Table,
  TableHead,
  TableBody,
  TableRow,
  TableCell,
} from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import { useNavigate } from 'react-router-dom';
import { useSuppliers } from '../../hooks/useSuppliers';
import { useInventory } from '../../hooks/useInventory';
import type { Supplier } from '../../types/supplier.types';
import PageHeader from '../../components/layout/PageHeader';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import SupplierForm from './SupplierForm';
import { SERVICE_TYPES } from '../../utils/constants';
import { formatDate } from '../../utils/dateUtils';

export default function SuppliersPage() {
  const navigate = useNavigate();
  const { suppliers, filters, setFilters, addSupplier, updateSupplier, deleteSupplier } = useSuppliers();
  const { getItemsBySupplier } = useInventory();
  const [formOpen, setFormOpen] = useState(false);
  const [editSupplier, setEditSupplier] = useState<Supplier | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  return (
    <Box>
      <PageHeader
        title="Tedarikçi Yönetimi"
        subtitle={`${suppliers.length} tedarikçi listeleniyor`}
        actionLabel="Yeni Tedarikçi"
        onAction={() => { setEditSupplier(null); setFormOpen(true); }}
      />

      <Card sx={{ p: 2, mb: 2 }}>
        <Grid container spacing={2} alignItems="center">
          <Grid size={{ xs: 12, md: 5 }}>
            <TextField fullWidth size="small" label="Ara..." value={filters.search}
              onChange={(e) => setFilters({ search: e.target.value })} />
          </Grid>
          <Grid size={{ xs: 12, md: 3 }}>
            <TextField select fullWidth size="small" label="Hizmet Türü" value={filters.hizmetTuru}
              onChange={(e) => setFilters({ hizmetTuru: e.target.value })}>
              <MenuItem value="">Tümü</MenuItem>
              {SERVICE_TYPES.map((t) => <MenuItem key={t} value={t}>{t}</MenuItem>)}
            </TextField>
          </Grid>
          <Grid size={{ xs: 12, md: 2 }}>
            <TextField select fullWidth size="small" label="Durum" value={filters.aktif}
              onChange={(e) => setFilters({ aktif: e.target.value as never })}>
              <MenuItem value="">Tümü</MenuItem>
              <MenuItem value="true">Aktif</MenuItem>
              <MenuItem value="false">Pasif</MenuItem>
            </TextField>
          </Grid>
        </Grid>
      </Card>

      <Card>
        <Table size="small">
          <TableHead>
            <TableRow sx={{ bgcolor: 'grey.50' }}>
              <TableCell sx={{ fontWeight: 700 }}>Tedarikçi Adı</TableCell>
              <TableCell sx={{ fontWeight: 700 }}>Açıklama</TableCell>
              <TableCell sx={{ fontWeight: 700 }}>İletişim</TableCell>
              <TableCell sx={{ fontWeight: 700 }}>E-posta</TableCell>
              <TableCell sx={{ fontWeight: 700 }}>Hizmet Türleri</TableCell>
              <TableCell sx={{ fontWeight: 700 }}>Durum</TableCell>
              <TableCell sx={{ fontWeight: 700 }}>Envanter</TableCell>
              <TableCell sx={{ fontWeight: 700 }}>Güncelleme</TableCell>
              <TableCell sx={{ fontWeight: 700 }} width={90}>İşlemler</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {suppliers.map((supplier) => {
              const inventoryCount = getItemsBySupplier(supplier.id).length;
              return (
                <TableRow
                  key={supplier.id}
                  hover
                  sx={{ cursor: 'pointer', '&:hover': { bgcolor: 'action.hover' } }}
                  onClick={() => navigate(`/tedarikciler/${supplier.id}`)}
                >
                  <TableCell>
                    <Typography variant="body2" fontWeight={700}>{supplier.ad}</Typography>
                    {supplier.kisaAd && (
                      <Typography variant="caption" color="text.secondary">{supplier.kisaAd}</Typography>
                    )}
                  </TableCell>
                  <TableCell>
                    <Typography
                      variant="body2"
                      sx={{ maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}
                    >
                      {supplier.aciklama}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2">{supplier.iletisimKisi}</Typography>
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2">{supplier.email}</Typography>
                  </TableCell>
                  <TableCell>
                    <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap' }}>
                      {supplier.hizmetTuru.slice(0, 3).map((t) => (
                        <Chip key={t} label={t} size="small" />
                      ))}
                    </Box>
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={supplier.aktif ? 'Aktif' : 'Pasif'}
                      color={supplier.aktif ? 'success' : 'default'}
                      size="small"
                    />
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={inventoryCount}
                      size="small"
                      color={inventoryCount > 0 ? 'primary' : 'default'}
                      variant="outlined"
                    />
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2">{formatDate(supplier.guncellenmeTarihi)}</Typography>
                  </TableCell>
                  <TableCell onClick={(e) => e.stopPropagation()}>
                    <Tooltip title="Düzenle">
                      <IconButton size="small" onClick={() => { setEditSupplier(supplier); setFormOpen(true); }}>
                        <EditIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Sil">
                      <IconButton size="small" color="error" onClick={() => setDeleteId(supplier.id)}>
                        <DeleteIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </Card>

      <SupplierForm
        open={formOpen}
        onClose={() => setFormOpen(false)}
        onSubmit={(data) => {
          if (editSupplier) updateSupplier(editSupplier.id, data);
          else addSupplier(data);
        }}
        initialData={editSupplier}
      />

      <ConfirmDialog
        open={!!deleteId}
        title="Tedarikçiyi Sil"
        message="Bu tedarikçiyi silmek istediğinizden emin misiniz?"
        onConfirm={() => { if (deleteId) deleteSupplier(deleteId); setDeleteId(null); }}
        onCancel={() => setDeleteId(null)}
      />
    </Box>
  );
}
