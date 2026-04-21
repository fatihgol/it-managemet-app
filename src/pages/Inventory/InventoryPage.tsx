import { useState, useMemo } from 'react';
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
import OpenInNewIcon from '@mui/icons-material/OpenInNew';
import SubdirectoryArrowRightIcon from '@mui/icons-material/SubdirectoryArrowRight';
import FolderIcon from '@mui/icons-material/Folder';
import { useNavigate } from 'react-router-dom';
import { useInventory } from '../../hooks/useInventory';
import { useSuppliers } from '../../hooks/useSuppliers';
import type { InventoryItem } from '../../types/inventory.types';
import PageHeader from '../../components/layout/PageHeader';
import { UsageStatusChip } from '../../components/common/StatusChip';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import InventoryForm from './InventoryForm';
import { DEPLOYMENT_TYPES, USAGE_STATUSES, INVENTORY_TYPES } from '../../utils/constants';
import { formatDate } from '../../utils/dateUtils';

const TYPE_COLORS: Record<string, 'default' | 'primary' | 'secondary' | 'info' | 'success' | 'warning' | 'error'> = {
  Application: 'primary',
  WebService: 'info',
  Integration: 'secondary',
  Device: 'default',
  Database: 'warning',
  Infrastructure: 'default',
  Platform: 'success',
};

const TYPE_LABELS: Record<string, string> = {
  Application: 'Uygulama',
  WebService: 'Web Servis',
  Integration: 'Entegrasyon',
  Device: 'Cihaz',
  Database: 'Veritabanı',
  Infrastructure: 'Altyapı',
  Platform: 'Platform',
};

type TableRowData =
  | { type: 'group'; item: InventoryItem; children: InventoryItem[] }
  | { type: 'child'; item: InventoryItem }
  | { type: 'orphan'; item: InventoryItem };

export default function InventoryPage() {
  const navigate = useNavigate();
  const { items, allItems, filters, setFilters, addItem, updateItem, deleteItem } = useInventory();
  const { allSuppliers } = useSuppliers();
  const [formOpen, setFormOpen] = useState(false);
  const [editItem, setEditItem] = useState<InventoryItem | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const groupedRows = useMemo((): TableRowData[] => {
    const rootItems = items.filter((i) => !i.parentId);
    const childMap: Record<string, InventoryItem[]> = {};
    const filteredIds = new Set(items.map((i) => i.id));

    for (const item of items) {
      if (item.parentId) {
        if (!childMap[item.parentId]) childMap[item.parentId] = [];
        childMap[item.parentId].push(item);
      }
    }

    const result: TableRowData[] = [];

    for (const root of rootItems) {
      const children = childMap[root.id] ?? [];
      if (children.length > 0) {
        result.push({ type: 'group', item: root, children });
        for (const child of children) {
          result.push({ type: 'child', item: child });
        }
      } else {
        result.push({ type: 'orphan', item: root });
      }
      delete childMap[root.id];
    }

    // Orphaned children (parent filtered out or parent has no parentId match)
    for (const item of items) {
      if (item.parentId && !filteredIds.has(item.parentId)) {
        // parent not in filtered list — already handled? Check if it was a root
        // If the parentId is not in rootItems, it means parent is filtered out
        const parentInRoot = rootItems.some((r) => r.id === item.parentId);
        if (!parentInRoot) {
          result.push({ type: 'orphan', item });
        }
      }
    }

    return result;
  }, [items]);

  return (
    <Box>
      <PageHeader
        title="Envanter Yönetimi"
        subtitle={`${items.length} kayıt listeleniyor`}
        actionLabel="Yeni Envanter"
        onAction={() => { setEditItem(null); setFormOpen(true); }}
      />

      {/* Filters */}
      <Card sx={{ p: 2, mb: 2 }}>
        <Grid container spacing={2} alignItems="center">
          <Grid size={{ xs: 12, md: 4 }}>
            <TextField fullWidth size="small" label="Ara..." value={filters.search}
              onChange={(e) => setFilters({ search: e.target.value })} />
          </Grid>
          <Grid size={{ xs: 6, md: 2 }}>
            <TextField select fullWidth size="small" label="Tip" value={filters.inventoryType}
              onChange={(e) => setFilters({ inventoryType: e.target.value as never })}>
              <MenuItem value="">Tümü</MenuItem>
              {INVENTORY_TYPES.map((t) => <MenuItem key={t.value} value={t.value}>{t.label}</MenuItem>)}
            </TextField>
          </Grid>
          <Grid size={{ xs: 6, md: 2 }}>
            <TextField select fullWidth size="small" label="Konumlama" value={filters.deploymentType}
              onChange={(e) => setFilters({ deploymentType: e.target.value as never })}>
              <MenuItem value="">Tümü</MenuItem>
              {DEPLOYMENT_TYPES.map((t) => <MenuItem key={t} value={t}>{t}</MenuItem>)}
            </TextField>
          </Grid>
          <Grid size={{ xs: 6, md: 2 }}>
            <TextField select fullWidth size="small" label="Durum" value={filters.usageStatus}
              onChange={(e) => setFilters({ usageStatus: e.target.value as never })}>
              <MenuItem value="">Tümü</MenuItem>
              {USAGE_STATUSES.map((u) => <MenuItem key={u} value={u}>{u}</MenuItem>)}
            </TextField>
          </Grid>
          <Grid size={{ xs: 6, md: 2 }}>
            <TextField select fullWidth size="small" label="Tedarikçi" value={filters.supplierId}
              onChange={(e) => setFilters({ supplierId: e.target.value })}>
              <MenuItem value="">Tümü</MenuItem>
              {allSuppliers.map((s) => <MenuItem key={s.id} value={s.id}>{s.ad}</MenuItem>)}
            </TextField>
          </Grid>
        </Grid>
      </Card>

      <Card>
        <Table size="small">
          <TableHead>
            <TableRow sx={{ bgcolor: 'grey.50' }}>
              <TableCell sx={{ fontWeight: 700 }}>Uygulama / Servis</TableCell>
              <TableCell sx={{ fontWeight: 700 }}>Tip</TableCell>
              <TableCell sx={{ fontWeight: 700 }}>Konumlama</TableCell>
              <TableCell sx={{ fontWeight: 700 }}>Durum</TableCell>
              <TableCell sx={{ fontWeight: 700 }}>IT Sistem Sahibi</TableCell>
              <TableCell sx={{ fontWeight: 700 }}>IT Departmanı</TableCell>
              <TableCell sx={{ fontWeight: 700 }}>Tedarikçi</TableCell>
              <TableCell sx={{ fontWeight: 700 }}>Güncelleme</TableCell>
              <TableCell sx={{ fontWeight: 700 }} width={110}>İşlemler</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {groupedRows.map((row) => {
              if (row.type === 'group') {
                const { item, children } = row;
                return [
                  <TableRow key={`group-header-${item.id}`} sx={{ bgcolor: 'primary.50' }}>
                    <TableCell colSpan={9}>
                      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <FolderIcon fontSize="small" sx={{ color: 'primary.main' }} />
                          <Typography
                            variant="body2"
                            fontWeight={700}
                            color="primary.main"
                            sx={{ cursor: 'pointer', '&:hover': { textDecoration: 'underline' } }}
                            onClick={() => navigate(`/envanter/${item.id}`)}
                          >
                            {item.name}
                          </Typography>
                          <Chip
                            label={`${children.length} alt bileşen`}
                            size="small"
                            color="primary"
                            variant="outlined"
                            sx={{ height: 20, fontSize: '0.7rem' }}
                          />
                        </Box>
                        <Box>
                          <Tooltip title="Görüntüle">
                            <IconButton size="small" onClick={() => navigate(`/envanter/${item.id}`)}>
                              <OpenInNewIcon fontSize="small" />
                            </IconButton>
                          </Tooltip>
                          <Tooltip title="Düzenle">
                            <IconButton size="small" onClick={() => { setEditItem(item); setFormOpen(true); }}>
                              <EditIcon fontSize="small" />
                            </IconButton>
                          </Tooltip>
                          <Tooltip title="Sil">
                            <IconButton size="small" color="error" onClick={() => setDeleteId(item.id)}>
                              <DeleteIcon fontSize="small" />
                            </IconButton>
                          </Tooltip>
                        </Box>
                      </Box>
                    </TableCell>
                  </TableRow>,
                  ...children.map((child) => (
                    <TableRow
                      key={child.id}
                      hover
                      sx={{ bgcolor: 'grey.50', '&:hover': { bgcolor: 'action.hover' } }}
                    >
                      <TableCell>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, pl: 3 }}>
                          <SubdirectoryArrowRightIcon fontSize="small" sx={{ color: 'text.disabled', flexShrink: 0 }} />
                          <Typography
                            variant="body2"
                            fontWeight={400}
                            color="primary.main"
                            sx={{ cursor: 'pointer', '&:hover': { textDecoration: 'underline' } }}
                            onClick={() => navigate(`/envanter/${child.id}`)}
                          >
                            {child.name}
                          </Typography>
                        </Box>
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={TYPE_LABELS[child.inventoryType] ?? child.inventoryType}
                          size="small"
                          color={TYPE_COLORS[child.inventoryType] ?? 'default'}
                          variant="outlined"
                        />
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={child.deploymentType}
                          size="small"
                          color={child.deploymentType === 'Cloud' ? 'info' : child.deploymentType === 'Hybrid' ? 'warning' : 'default'}
                          variant="outlined"
                        />
                      </TableCell>
                      <TableCell><UsageStatusChip status={child.usageStatus} /></TableCell>
                      <TableCell><Typography variant="body2">{child.itSystemOwner}</Typography></TableCell>
                      <TableCell><Typography variant="body2">{child.itDepartment}</Typography></TableCell>
                      <TableCell><Typography variant="body2">{child.supplierName}</Typography></TableCell>
                      <TableCell><Typography variant="body2">{formatDate(child.updatedAt)}</Typography></TableCell>
                      <TableCell>
                        <Tooltip title="Görüntüle">
                          <IconButton size="small" onClick={() => navigate(`/envanter/${child.id}`)}>
                            <OpenInNewIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Düzenle">
                          <IconButton size="small" onClick={() => { setEditItem(child); setFormOpen(true); }}>
                            <EditIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Sil">
                          <IconButton size="small" color="error" onClick={() => setDeleteId(child.id)}>
                            <DeleteIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                      </TableCell>
                    </TableRow>
                  )),
                ];
              }

              // type === 'child' or 'orphan'
              const item = row.item;
              const isChild = row.type === 'child';
              return (
                <TableRow
                  key={item.id}
                  hover
                  sx={{
                    bgcolor: isChild ? 'grey.50' : 'background.paper',
                    '&:hover': { bgcolor: 'action.hover' },
                  }}
                >
                  <TableCell>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, pl: isChild ? 3 : 0 }}>
                      {isChild && <SubdirectoryArrowRightIcon fontSize="small" sx={{ color: 'text.disabled', flexShrink: 0 }} />}
                      <Typography
                        variant="body2"
                        fontWeight={isChild ? 400 : 700}
                        color="primary.main"
                        sx={{ cursor: 'pointer', '&:hover': { textDecoration: 'underline' } }}
                        onClick={() => navigate(`/envanter/${item.id}`)}
                      >
                        {item.name}
                      </Typography>
                    </Box>
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={TYPE_LABELS[item.inventoryType] ?? item.inventoryType}
                      size="small"
                      color={TYPE_COLORS[item.inventoryType] ?? 'default'}
                      variant="outlined"
                    />
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={item.deploymentType}
                      size="small"
                      color={item.deploymentType === 'Cloud' ? 'info' : item.deploymentType === 'Hybrid' ? 'warning' : 'default'}
                      variant="outlined"
                    />
                  </TableCell>
                  <TableCell><UsageStatusChip status={item.usageStatus} /></TableCell>
                  <TableCell><Typography variant="body2">{item.itSystemOwner}</Typography></TableCell>
                  <TableCell><Typography variant="body2">{item.itDepartment}</Typography></TableCell>
                  <TableCell><Typography variant="body2">{item.supplierName}</Typography></TableCell>
                  <TableCell><Typography variant="body2">{formatDate(item.updatedAt)}</Typography></TableCell>
                  <TableCell>
                    <Tooltip title="Görüntüle">
                      <IconButton size="small" onClick={() => navigate(`/envanter/${item.id}`)}>
                        <OpenInNewIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Düzenle">
                      <IconButton size="small" onClick={() => { setEditItem(item); setFormOpen(true); }}>
                        <EditIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Sil">
                      <IconButton size="small" color="error" onClick={() => setDeleteId(item.id)}>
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

      <InventoryForm
        open={formOpen}
        onClose={() => setFormOpen(false)}
        onSubmit={(data) => {
          if (editItem) updateItem(editItem.id, data);
          else addItem(data);
        }}
        initialData={editItem}
        suppliers={allSuppliers}
        allItems={allItems}
      />

      <ConfirmDialog
        open={!!deleteId}
        title="Kaydı Sil"
        message="Bu envanter kaydını silmek istediğinizden emin misiniz?"
        onConfirm={() => { if (deleteId) deleteItem(deleteId); setDeleteId(null); }}
        onCancel={() => setDeleteId(null)}
      />
    </Box>
  );
}
