import { useState } from 'react';
import {
  Box, Card, CardContent, Typography, Chip, Table, TableHead, TableRow, TableCell,
  TableBody, Button, TextField, MenuItem, InputAdornment, Grid,
  TablePagination, IconButton, Tooltip,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import SearchIcon from '@mui/icons-material/Search';
import VisibilityIcon from '@mui/icons-material/Visibility';
import DeleteIcon from '@mui/icons-material/Delete';
import RocketLaunchIcon from '@mui/icons-material/RocketLaunch';
import { useNavigate } from 'react-router-dom';
import { useReleases } from '../../hooks/useReleases';
import {
  RELEASE_STATUSES, RELEASE_STATUS_COLORS, RELEASE_TYPES,
  RELEASE_TYPE_LABELS, RELEASE_TYPE_COLORS,
} from '../../utils/constants';
import type { ReleaseStatus, ReleaseType } from '../../types/release.types';
import ReleaseFormDialog from './components/ReleaseFormDialog';

const STATUS_GROUPS = [
  { label: 'Planlama', statuses: ['Planlama', 'Geliştirme'] },
  { label: 'Test / UAT', statuses: ['Test', 'UAT'] },
  { label: 'Onay Bekliyor', statuses: ['Onay Bekliyor', 'Onaylandı'] },
  { label: 'Canlıya Alındı', statuses: ['Canlıya Alındı'] },
];

export default function ReleasesPage() {
  const navigate = useNavigate();
  const [filters, setFilters] = useState({ search: '', status: '' as ReleaseStatus | '', type: '' });
  const { releases, allReleases, deleteRelease } = useReleases(filters);
  const [formOpen, setFormOpen] = useState(false);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(15);

  const countByStatusGroup = (statuses: string[]) =>
    allReleases.filter(r => statuses.includes(r.status)).length;

  const displayed = releases.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);

  return (
    <Box>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 3, flexWrap: 'wrap', gap: 1 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <RocketLaunchIcon color="primary" />
          <Typography variant="h5" fontWeight={700} color="primary.main">
            Sürüm Yönetimi
          </Typography>
        </Box>
        <Button variant="contained" startIcon={<AddIcon />} onClick={() => setFormOpen(true)}>
          Yeni Sürüm
        </Button>
      </Box>

      {/* Özet kartlar */}
      <Grid container spacing={2} sx={{ mb: 3 }}>
        {STATUS_GROUPS.map(group => (
          <Grid key={group.label} size={{ xs: 6, md: 3 }}>
            <Card
              sx={{
                cursor: 'pointer',
                '&:hover': { boxShadow: 3 },
                borderTop: '3px solid',
                borderColor: group.label === 'Canlıya Alındı' ? 'success.main' : 'primary.main',
              }}
              onClick={() => {
                setFilters(f => ({ ...f, status: (group.statuses[0] as ReleaseStatus) }));
                setPage(0);
              }}
            >
              <CardContent sx={{ textAlign: 'center', py: 2 }}>
                <Typography variant="h4" fontWeight={800} color={group.label === 'Canlıya Alındı' ? 'success.main' : 'primary.main'}>
                  {countByStatusGroup(group.statuses)}
                </Typography>
                <Typography variant="caption" color="text.secondary">{group.label}</Typography>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* Filtreler */}
      <Card sx={{ mb: 2 }}>
        <CardContent sx={{ pb: '12px !important' }}>
          <Grid container spacing={2} alignItems="center">
            <Grid size={{ xs: 12, md: 5 }}>
              <TextField
                fullWidth size="small" placeholder="Ara (numara, başlık, versiyon, sistem...)"
                value={filters.search}
                onChange={e => { setFilters(f => ({ ...f, search: e.target.value })); setPage(0); }}
                InputProps={{ startAdornment: <InputAdornment position="start"><SearchIcon fontSize="small" /></InputAdornment> }}
              />
            </Grid>
            <Grid size={{ xs: 6, md: 3 }}>
              <TextField select fullWidth size="small" label="Durum" value={filters.status}
                onChange={e => { setFilters(f => ({ ...f, status: e.target.value as ReleaseStatus | '' })); setPage(0); }}>
                <MenuItem value="">Tümü</MenuItem>
                {RELEASE_STATUSES.map(s => <MenuItem key={s} value={s}>{s}</MenuItem>)}
              </TextField>
            </Grid>
            <Grid size={{ xs: 6, md: 2 }}>
              <TextField select fullWidth size="small" label="Tip" value={filters.type}
                onChange={e => { setFilters(f => ({ ...f, type: e.target.value })); setPage(0); }}>
                <MenuItem value="">Tümü</MenuItem>
                {RELEASE_TYPES.map(t => <MenuItem key={t} value={t}>{RELEASE_TYPE_LABELS[t]}</MenuItem>)}
              </TextField>
            </Grid>
            <Grid size={{ xs: 6, md: 2 }}>
              <Button variant="outlined" size="small" onClick={() => { setFilters({ search: '', status: '', type: '' }); setPage(0); }}>
                Temizle
              </Button>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {/* Tablo */}
      <Card>
        <Table size="small">
          <TableHead>
            <TableRow sx={{ bgcolor: 'grey.50' }}>
              <TableCell sx={{ fontWeight: 700 }}>Sürüm No</TableCell>
              <TableCell sx={{ fontWeight: 700 }}>Başlık</TableCell>
              <TableCell sx={{ fontWeight: 700 }}>Versiyon</TableCell>
              <TableCell sx={{ fontWeight: 700 }}>Tip</TableCell>
              <TableCell sx={{ fontWeight: 700 }}>Sistem</TableCell>
              <TableCell sx={{ fontWeight: 700 }}>Proje / Sprint</TableCell>
              <TableCell sx={{ fontWeight: 700 }}>Planlanan Tarih</TableCell>
              <TableCell sx={{ fontWeight: 700 }}>SDLC</TableCell>
              <TableCell sx={{ fontWeight: 700 }}>Değişiklik</TableCell>
              <TableCell sx={{ fontWeight: 700 }}>Durum</TableCell>
              <TableCell width={80}>İşlem</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {displayed.map(r => (
              <TableRow key={r.id} hover>
                <TableCell>
                  <Typography
                    variant="body2" fontWeight={700} color="primary.main"
                    sx={{ cursor: 'pointer', '&:hover': { textDecoration: 'underline' } }}
                    onClick={() => navigate(`/surum-yonetimi/${r.id}`)}
                  >
                    {r.releaseNo}
                  </Typography>
                </TableCell>
                <TableCell sx={{ maxWidth: 180 }}>
                  <Typography variant="body2" noWrap title={r.title}>{r.title}</Typography>
                </TableCell>
                <TableCell>
                  <Typography variant="body2" fontWeight={600} color="secondary.main">{r.version}</Typography>
                </TableCell>
                <TableCell>
                  <Chip label={r.type} color={RELEASE_TYPE_COLORS[r.type as ReleaseType]} size="small" />
                </TableCell>
                <TableCell>
                  <Typography variant="body2">{r.inventoryName || '—'}</Typography>
                </TableCell>
                <TableCell>
                  <Typography variant="caption" color="text.secondary">
                    {r.sprintName || r.projectNo || '—'}
                  </Typography>
                </TableCell>
                <TableCell>
                  <Typography variant="caption">
                    {r.plannedDate ? new Date(r.plannedDate).toLocaleDateString('tr-TR') : '—'}
                  </Typography>
                </TableCell>
                <TableCell>
                  {r.sdlcItemNos.length > 0 ? (
                    <Chip label={`${r.sdlcItemNos.length} kalem`} size="small" variant="outlined" />
                  ) : '—'}
                </TableCell>
                <TableCell>
                  {r.changeNo ? (
                    <Typography variant="caption" color="primary.main" sx={{ cursor: 'pointer', '&:hover': { textDecoration: 'underline' } }}
                      onClick={() => navigate(`/degisiklik-yonetimi/${r.changeId}`)}>
                      {r.changeNo}
                    </Typography>
                  ) : '—'}
                </TableCell>
                <TableCell>
                  <Chip label={r.status} color={RELEASE_STATUS_COLORS[r.status as ReleaseStatus]} size="small" />
                </TableCell>
                <TableCell>
                  <Tooltip title="Detay">
                    <IconButton size="small" onClick={() => navigate(`/surum-yonetimi/${r.id}`)}>
                      <VisibilityIcon fontSize="small" />
                    </IconButton>
                  </Tooltip>
                  <Tooltip title="Sil">
                    <IconButton size="small" color="error" onClick={() => deleteRelease(r.id)}>
                      <DeleteIcon fontSize="small" />
                    </IconButton>
                  </Tooltip>
                </TableCell>
              </TableRow>
            ))}
            {displayed.length === 0 && (
              <TableRow>
                <TableCell colSpan={11} align="center" sx={{ py: 4 }}>
                  <Typography color="text.secondary">Sürüm kaydı bulunamadı</Typography>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
        <TablePagination
          component="div"
          count={releases.length}
          page={page}
          onPageChange={(_, p) => setPage(p)}
          rowsPerPage={rowsPerPage}
          onRowsPerPageChange={e => { setRowsPerPage(parseInt(e.target.value, 10)); setPage(0); }}
          labelRowsPerPage="Sayfa başına:"
          labelDisplayedRows={({ from, to, count }) => `${from}-${to} / ${count}`}
        />
      </Card>

      <ReleaseFormDialog open={formOpen} onClose={() => setFormOpen(false)} />
    </Box>
  );
}
