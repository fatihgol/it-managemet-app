import { useState } from 'react';
import {
  Box, Card, CardContent, Typography, Chip, Table, TableHead, TableRow, TableCell,
  TableBody, Button, TextField, MenuItem, InputAdornment, Grid,
  TablePagination, IconButton, Tooltip, ToggleButtonGroup, ToggleButton, Alert,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import SearchIcon from '@mui/icons-material/Search';
import VisibilityIcon from '@mui/icons-material/Visibility';
import DeleteIcon from '@mui/icons-material/Delete';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';
import { useNavigate } from 'react-router-dom';
import { useFindings, isOverdue } from '../../hooks/useFindings';
import {
  FINDING_TYPES, FINDING_TYPE_LABELS, FINDING_SEVERITIES,
  FINDING_SEVERITY_COLORS, FINDING_STATUSES, FINDING_STATUS_COLORS, FINDING_SOURCES,
} from '../../utils/constants';
import type { FindingType, FindingSeverity } from '../../types/finding.types';
import FindingFormDialog from './components/FindingFormDialog';

const SEV_BG: Record<FindingSeverity, string> = {
  Kritik: '#d32f2f', Yüksek: '#ed6c02', Orta: '#0288d1', Düşük: '#757575', Bilgi: '#2e7d32',
};

export default function FindingsPage() {
  const navigate = useNavigate();
  const { findings, allFindings, filters, setFilters, deleteFinding, stats } = useFindings();
  const [formOpen, setFormOpen] = useState(false);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(15);
  const [typeFilter, setTypeFilter] = useState<FindingType | ''>('');

  const handleTypeFilter = (_: unknown, val: FindingType | '') => {
    setTypeFilter(val ?? '');
    setFilters({ type: val ?? '' });
    setPage(0);
  };

  const displayed = findings.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);

  return (
    <Box>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 3, flexWrap: 'wrap', gap: 1 }}>
        <Typography variant="h5" fontWeight={700} color="primary.main">
          Bulgular Yönetimi
        </Typography>
        <Button variant="contained" startIcon={<AddIcon />} onClick={() => setFormOpen(true)}>
          Yeni Bulgu
        </Button>
      </Box>

      {/* Kritik / gecikmiş uyarı */}
      {stats.critical > 0 && (
        <Alert severity="error" icon={<WarningAmberIcon />} sx={{ mb: 2 }}>
          <strong>{stats.critical} kritik bulgu</strong> giderim bekliyor.
          {stats.overdue > 0 && ` • ${stats.overdue} bulgunun son tarihi geçti.`}
        </Alert>
      )}

      {/* Önem derecesi özet kartları */}
      <Grid container spacing={2} sx={{ mb: 3 }}>
        {FINDING_SEVERITIES.map(sev => (
          <Grid key={sev} size={{ xs: 6, sm: 4, md: 2 }}>
            <Card
              sx={{
                cursor: 'pointer',
                border: filters.severity === sev ? `2px solid ${SEV_BG[sev]}` : '2px solid transparent',
                '&:hover': { boxShadow: 3 },
              }}
              onClick={() => {
                setFilters({ severity: filters.severity === sev ? '' : sev });
                setPage(0);
              }}
            >
              <CardContent sx={{ textAlign: 'center', py: 1.5, px: 1, '&:last-child': { pb: 1.5 } }}>
                <Typography variant="h4" fontWeight={800} sx={{ color: SEV_BG[sev] }}>
                  {stats.bySeverity[sev] ?? 0}
                </Typography>
                <Typography variant="caption" color="text.secondary">{sev}</Typography>
              </CardContent>
            </Card>
          </Grid>
        ))}
        <Grid size={{ xs: 6, sm: 4, md: 2 }}>
          <Card
            sx={{ cursor: 'pointer', border: filters.onlyOverdue ? '2px solid #d32f2f' : '2px solid transparent' }}
            onClick={() => { setFilters({ onlyOverdue: !filters.onlyOverdue }); setPage(0); }}
          >
            <CardContent sx={{ textAlign: 'center', py: 1.5, px: 1, '&:last-child': { pb: 1.5 } }}>
              <Typography variant="h4" fontWeight={800} color="error.main">{stats.overdue}</Typography>
              <Typography variant="caption" color="text.secondary">Gecikmiş</Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Açık bulgular banner */}
      <Box sx={{ display: 'flex', gap: 1, mb: 2, flexWrap: 'wrap', alignItems: 'center' }}>
        <Typography variant="body2" color="text.secondary">
          Toplam: <strong>{allFindings.length}</strong> &nbsp;|&nbsp;
          Açık: <strong>{stats.open}</strong> &nbsp;|&nbsp;
          Bu ay kapatılan: <strong>{stats.closedThisMonth}</strong>
        </Typography>
        <Box sx={{ flex: 1 }} />
        <Chip
          label="Sadece Açık"
          variant={filters.onlyOpen ? 'filled' : 'outlined'}
          color="warning"
          size="small"
          onClick={() => { setFilters({ onlyOpen: !filters.onlyOpen }); setPage(0); }}
        />
      </Box>

      {/* Tip filtresi */}
      <ToggleButtonGroup
        value={typeFilter}
        exclusive
        onChange={handleTypeFilter}
        size="small"
        sx={{ mb: 2, flexWrap: 'wrap', gap: 0.5 }}
      >
        <ToggleButton value="">Tümü</ToggleButton>
        {FINDING_TYPES.map(t => (
          <ToggleButton key={t} value={t}>{FINDING_TYPE_LABELS[t]}</ToggleButton>
        ))}
      </ToggleButtonGroup>

      {/* Filters */}
      <Card sx={{ mb: 2 }}>
        <CardContent sx={{ pb: '12px !important' }}>
          <Grid container spacing={2} alignItems="center">
            <Grid size={{ xs: 12, md: 4 }}>
              <TextField
                fullWidth size="small" placeholder="Ara (numara, başlık, CVE, sistem...)"
                value={filters.search}
                onChange={e => { setFilters({ search: e.target.value }); setPage(0); }}
                InputProps={{ startAdornment: <InputAdornment position="start"><SearchIcon fontSize="small" /></InputAdornment> }}
              />
            </Grid>
            <Grid size={{ xs: 6, md: 2 }}>
              <TextField select fullWidth size="small" label="Önem" value={filters.severity}
                onChange={e => { setFilters({ severity: e.target.value as FindingSeverity | '' }); setPage(0); }}>
                <MenuItem value="">Tümü</MenuItem>
                {FINDING_SEVERITIES.map(s => <MenuItem key={s} value={s}>{s}</MenuItem>)}
              </TextField>
            </Grid>
            <Grid size={{ xs: 6, md: 2 }}>
              <TextField select fullWidth size="small" label="Durum" value={filters.status}
                onChange={e => { setFilters({ status: e.target.value as never }); setPage(0); }}>
                <MenuItem value="">Tümü</MenuItem>
                {FINDING_STATUSES.map(s => <MenuItem key={s} value={s}>{s}</MenuItem>)}
              </TextField>
            </Grid>
            <Grid size={{ xs: 6, md: 2 }}>
              <TextField select fullWidth size="small" label="Kaynak" value={filters.source}
                onChange={e => { setFilters({ source: e.target.value as never }); setPage(0); }}>
                <MenuItem value="">Tümü</MenuItem>
                {FINDING_SOURCES.map(s => <MenuItem key={s} value={s}>{s}</MenuItem>)}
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
              <TableCell sx={{ fontWeight: 700 }}>Tip</TableCell>
              <TableCell sx={{ fontWeight: 700 }}>Önem</TableCell>
              <TableCell sx={{ fontWeight: 700 }}>Kaynak</TableCell>
              <TableCell sx={{ fontWeight: 700 }}>Sistem</TableCell>
              <TableCell sx={{ fontWeight: 700 }}>CVE / Madde</TableCell>
              <TableCell sx={{ fontWeight: 700 }}>Son Tarih</TableCell>
              <TableCell sx={{ fontWeight: 700 }}>Durum</TableCell>
              <TableCell width={80}>İşlem</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {displayed.map(f => {
              const overdue = isOverdue(f);
              return (
                <TableRow key={f.id} hover sx={overdue ? { bgcolor: 'error.50' } : {}}>
                  <TableCell>
                    <Typography
                      variant="body2" fontWeight={700}
                      sx={{ color: SEV_BG[f.severity], cursor: 'pointer', '&:hover': { textDecoration: 'underline' } }}
                      onClick={() => navigate(`/bulgular/${f.id}`)}
                    >
                      {f.findingNo}
                    </Typography>
                  </TableCell>
                  <TableCell sx={{ maxWidth: 200 }}>
                    <Typography variant="body2" noWrap title={f.title}>{f.title}</Typography>
                  </TableCell>
                  <TableCell>
                    <Chip label={FINDING_TYPE_LABELS[f.type]} size="small" variant="outlined" sx={{ fontSize: '0.7rem' }} />
                  </TableCell>
                  <TableCell>
                    <Chip label={f.severity} color={FINDING_SEVERITY_COLORS[f.severity]} size="small" />
                  </TableCell>
                  <TableCell>
                    <Typography variant="caption">{f.source}</Typography>
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2">{f.inventoryName || '—'}</Typography>
                  </TableCell>
                  <TableCell>
                    <Typography variant="caption" color="primary.main">
                      {f.cveId || f.complianceClause || '—'}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    {f.remediationDueDate ? (
                      <Typography variant="caption" color={overdue ? 'error.main' : 'text.primary'} fontWeight={overdue ? 700 : 400}>
                        {overdue && '⚠ '}
                        {new Date(f.remediationDueDate).toLocaleDateString('tr-TR')}
                      </Typography>
                    ) : '—'}
                  </TableCell>
                  <TableCell>
                    <Chip label={f.status} color={FINDING_STATUS_COLORS[f.status]} size="small" />
                  </TableCell>
                  <TableCell>
                    <Tooltip title="Detay">
                      <IconButton size="small" onClick={() => navigate(`/bulgular/${f.id}`)}>
                        <VisibilityIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Sil">
                      <IconButton size="small" color="error" onClick={() => deleteFinding(f.id)}>
                        <DeleteIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                  </TableCell>
                </TableRow>
              );
            })}
            {displayed.length === 0 && (
              <TableRow>
                <TableCell colSpan={10} align="center" sx={{ py: 4 }}>
                  <Typography color="text.secondary">Bulgu bulunamadı</Typography>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
        <TablePagination
          component="div"
          count={findings.length}
          page={page}
          onPageChange={(_, p) => setPage(p)}
          rowsPerPage={rowsPerPage}
          onRowsPerPageChange={e => { setRowsPerPage(parseInt(e.target.value, 10)); setPage(0); }}
          labelRowsPerPage="Sayfa başına:"
          labelDisplayedRows={({ from, to, count }) => `${from}-${to} / ${count}`}
        />
      </Card>

      <FindingFormDialog open={formOpen} onClose={() => setFormOpen(false)} />
    </Box>
  );
}
