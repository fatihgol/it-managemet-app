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
import { useNavigate } from 'react-router-dom';
import { useSDLC } from '../../hooks/useSDLC';
import {
  SDLC_PHASES, SDLC_PHASE_LABELS, SDLC_ITEM_TYPES, SDLC_ITEM_TYPE_LABELS,
  SDLC_STATUSES, SDLC_STATUS_COLORS,
} from '../../utils/constants';
import type { SDLCPhase, SDLCItemType, SDLCItemStatus } from '../../types/sdlc.types';
import SDLCFormDialog from './components/SDLCFormDialog';

const PHASE_ICONS: Record<SDLCPhase, string> = {
  Requirements: '📋',
  Design: '🎨',
  Development: '💻',
  Testing: '🧪',
  Deployment: '🚀',
  Maintenance: '🔧',
};

const PHASE_COLORS: Record<SDLCPhase, string> = {
  Requirements: '#1976d2',
  Design: '#7b1fa2',
  Development: '#388e3c',
  Testing: '#f57c00',
  Deployment: '#d32f2f',
  Maintenance: '#455a64',
};

export default function SDLCPage() {
  const navigate = useNavigate();
  const { items, filterItems, deleteItem } = useSDLC();
  const [formOpen, setFormOpen] = useState(false);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(15);
  const [search, setSearch] = useState('');
  const [filterPhase, setFilterPhase] = useState('');
  const [filterType, setFilterType] = useState('');
  const [filterStatus, setFilterStatus] = useState('');

  const filtered = filterItems({ search, phase: filterPhase, type: filterType, status: filterStatus });
  const paged = filtered.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);

  const phaseCounts = SDLC_PHASES.reduce((acc, phase) => {
    acc[phase] = items.filter(i => i.phase === phase).length;
    return acc;
  }, {} as Record<SDLCPhase, number>);

  return (
    <Box>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 3, flexWrap: 'wrap', gap: 1 }}>
        <Typography variant="h5" fontWeight={700} color="primary.main">
          SDLC Yönetimi
        </Typography>
        <Button variant="contained" startIcon={<AddIcon />} onClick={() => setFormOpen(true)}>
          Yeni Kayıt
        </Button>
      </Box>

      {/* Phase Summary Cards */}
      <Grid container spacing={2} sx={{ mb: 3 }}>
        {SDLC_PHASES.map(phase => (
          <Grid key={phase} size={{ xs: 6, sm: 4, md: 2 }}>
            <Card
              sx={{ cursor: 'pointer', border: filterPhase === phase ? `2px solid ${PHASE_COLORS[phase]}` : '2px solid transparent' }}
              onClick={() => setFilterPhase(prev => prev === phase ? '' : phase)}
            >
              <CardContent sx={{ textAlign: 'center', py: 2, px: 1, '&:last-child': { pb: 2 } }}>
                <Typography variant="h4">{PHASE_ICONS[phase]}</Typography>
                <Typography variant="h5" fontWeight={700} sx={{ color: PHASE_COLORS[phase] }}>
                  {phaseCounts[phase]}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  {SDLC_PHASE_LABELS[phase]}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* Filters */}
      <Card sx={{ mb: 2 }}>
        <CardContent sx={{ pb: '12px !important' }}>
          <Grid container spacing={2} alignItems="center">
            <Grid size={{ xs: 12, md: 4 }}>
              <TextField
                fullWidth size="small" placeholder="Ara (numara, başlık, yazar, proje...)"
                value={search} onChange={e => setSearch(e.target.value)}
                InputProps={{ startAdornment: <InputAdornment position="start"><SearchIcon fontSize="small" /></InputAdornment> }}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 4, md: 2 }}>
              <TextField select fullWidth size="small" label="Faz" value={filterPhase}
                onChange={e => setFilterPhase(e.target.value)}>
                <MenuItem value="">Tümü</MenuItem>
                {SDLC_PHASES.map(p => (
                  <MenuItem key={p} value={p}>{PHASE_ICONS[p]} {SDLC_PHASE_LABELS[p]}</MenuItem>
                ))}
              </TextField>
            </Grid>
            <Grid size={{ xs: 12, sm: 4, md: 3 }}>
              <TextField select fullWidth size="small" label="Tip" value={filterType}
                onChange={e => setFilterType(e.target.value)}>
                <MenuItem value="">Tümü</MenuItem>
                {SDLC_ITEM_TYPES.map(t => (
                  <MenuItem key={t} value={t}>{SDLC_ITEM_TYPE_LABELS[t]}</MenuItem>
                ))}
              </TextField>
            </Grid>
            <Grid size={{ xs: 12, sm: 4, md: 3 }}>
              <TextField select fullWidth size="small" label="Durum" value={filterStatus}
                onChange={e => setFilterStatus(e.target.value)}>
                <MenuItem value="">Tümü</MenuItem>
                {SDLC_STATUSES.map(s => <MenuItem key={s} value={s}>{s}</MenuItem>)}
              </TextField>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {/* Table */}
      <Card>
        <Table size="small">
          <TableHead>
            <TableRow sx={{ bgcolor: 'grey.50' }}>
              <TableCell sx={{ fontWeight: 700 }}>Numara</TableCell>
              <TableCell sx={{ fontWeight: 700 }}>Başlık</TableCell>
              <TableCell sx={{ fontWeight: 700 }}>Faz</TableCell>
              <TableCell sx={{ fontWeight: 700 }}>Tip</TableCell>
              <TableCell sx={{ fontWeight: 700 }}>Proje / Sistem</TableCell>
              <TableCell sx={{ fontWeight: 700 }}>Yazar</TableCell>
              <TableCell sx={{ fontWeight: 700 }}>Versiyon</TableCell>
              <TableCell sx={{ fontWeight: 700 }}>Durum</TableCell>
              <TableCell width={90}>İşlem</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {paged.map(item => (
              <TableRow key={item.id} hover>
                <TableCell>
                  <Typography
                    variant="body2" fontWeight={700}
                    sx={{ color: PHASE_COLORS[item.phase], cursor: 'pointer', '&:hover': { textDecoration: 'underline' } }}
                    onClick={() => navigate(`/sdlc/${item.id}`)}
                  >
                    {item.itemNo}
                  </Typography>
                </TableCell>
                <TableCell>
                  <Typography variant="body2" sx={{ maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {item.title}
                  </Typography>
                </TableCell>
                <TableCell>
                  <Chip
                    label={`${PHASE_ICONS[item.phase]} ${SDLC_PHASE_LABELS[item.phase]}`}
                    size="small"
                    sx={{ bgcolor: PHASE_COLORS[item.phase] + '22', color: PHASE_COLORS[item.phase], fontWeight: 600 }}
                  />
                </TableCell>
                <TableCell>
                  <Chip label={SDLC_ITEM_TYPE_LABELS[item.type as SDLCItemType]} size="small" variant="outlined" />
                </TableCell>
                <TableCell>
                  <Typography variant="body2">
                    {item.projectName || item.inventoryName || '—'}
                  </Typography>
                </TableCell>
                <TableCell>
                  <Typography variant="body2">{item.author || '—'}</Typography>
                </TableCell>
                <TableCell>
                  <Typography variant="body2">{item.version || '1.0'}</Typography>
                </TableCell>
                <TableCell>
                  <Chip
                    label={item.status}
                    color={SDLC_STATUS_COLORS[item.status as SDLCItemStatus]}
                    size="small"
                  />
                </TableCell>
                <TableCell>
                  <Tooltip title="Detay">
                    <IconButton size="small" onClick={() => navigate(`/sdlc/${item.id}`)}>
                      <VisibilityIcon fontSize="small" />
                    </IconButton>
                  </Tooltip>
                  <Tooltip title="Sil">
                    <IconButton size="small" color="error" onClick={() => deleteItem(item.id)}>
                      <DeleteIcon fontSize="small" />
                    </IconButton>
                  </Tooltip>
                </TableCell>
              </TableRow>
            ))}
            {paged.length === 0 && (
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
          count={filtered.length}
          page={page}
          onPageChange={(_, p) => setPage(p)}
          rowsPerPage={rowsPerPage}
          onRowsPerPageChange={e => { setRowsPerPage(parseInt(e.target.value, 10)); setPage(0); }}
          labelRowsPerPage="Sayfa başına:"
          labelDisplayedRows={({ from, to, count }) => `${from}-${to} / ${count}`}
        />
      </Card>

      <SDLCFormDialog open={formOpen} onClose={() => setFormOpen(false)} />
    </Box>
  );
}
