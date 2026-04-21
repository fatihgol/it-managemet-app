import { useState } from 'react';
import {
  Box, Card, Grid, Typography, Chip, Table, TableHead, TableBody, TableRow, TableCell,
  IconButton, Tooltip, TablePagination, LinearProgress, ToggleButtonGroup, ToggleButton,
  TextField, MenuItem,
} from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import { useNavigate } from 'react-router-dom';
import { useProjects } from '../../hooks/useProjects';
import type { Project } from '../../types/project.types';
import PageHeader from '../../components/layout/PageHeader';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import {
  PROJECT_METHODOLOGIES, PROJECT_STATUSES, TASK_PRIORITIES,
  PROJECT_STATUS_COLORS, PROJECT_METHODOLOGY_LABELS, PRIORITY_COLORS,
} from '../../utils/constants';
import ProjectFormDialog from './components/ProjectFormDialog';

export default function ProjectsPage() {
  const navigate = useNavigate();
  const { projects, allProjects, filters, setFilters, deleteProject } = useProjects();
  const [formOpen, setFormOpen] = useState(false);
  const [editProject, setEditProject] = useState<Project | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(25);

  const activeCount = allProjects.filter(p => p.status === 'Aktif').length;
  const planningCount = allProjects.filter(p => p.status === 'Planlama').length;
  const completedCount = allProjects.filter(p => p.status === 'Tamamlandı').length;

  const pagedProjects = projects.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);

  return (
    <Box>
      <PageHeader
        title="Proje Yönetimi"
        subtitle={`${projects.length} proje listeleniyor`}
        actionLabel="Yeni Proje"
        onAction={() => { setEditProject(null); setFormOpen(true); }}
      />

      <Grid container spacing={2} sx={{ mb: 2 }}>
        {[
          { label: 'Aktif', value: activeCount, color: 'success.main' },
          { label: 'Planlama', value: planningCount, color: 'info.main' },
          { label: 'Tamamlanan', value: completedCount, color: 'text.secondary' },
          { label: 'Toplam', value: allProjects.length, color: 'primary.main' },
        ].map(card => (
          <Grid key={card.label} size={{ xs: 6, md: 3 }}>
            <Card sx={{ p: 2, textAlign: 'center' }}>
              <Typography variant="h4" fontWeight={700} color={card.color}>{card.value}</Typography>
              <Typography variant="body2" color="text.secondary">{card.label}</Typography>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* Filtreler */}
      <Card sx={{ p: 2, mb: 2 }}>
        <Box sx={{ mb: 1.5, display: 'flex', gap: 1, flexWrap: 'wrap', alignItems: 'center' }}>
          <Typography variant="body2" fontWeight={600}>Metodoloji:</Typography>
          <ToggleButtonGroup size="small" value={filters.methodology} exclusive
            onChange={(_, v) => { setFilters({ methodology: v ?? '' }); setPage(0); }}>
            <ToggleButton value="">Tümü</ToggleButton>
            {PROJECT_METHODOLOGIES.map(m => (
              <ToggleButton key={m} value={m}>{PROJECT_METHODOLOGY_LABELS[m]}</ToggleButton>
            ))}
          </ToggleButtonGroup>
        </Box>
        <Grid container spacing={2}>
          <Grid size={{ xs: 12, md: 5 }}>
            <TextField fullWidth size="small" label="Ara..." value={filters.search}
              onChange={e => { setFilters({ search: e.target.value }); setPage(0); }} />
          </Grid>
          <Grid size={{ xs: 12, md: 3 }}>
            <TextField select fullWidth size="small" label="Durum" value={filters.status}
              onChange={e => { setFilters({ status: e.target.value as never }); setPage(0); }}>
              <MenuItem value="">Tümü</MenuItem>
              {PROJECT_STATUSES.map(s => <MenuItem key={s} value={s}>{s}</MenuItem>)}
            </TextField>
          </Grid>
          <Grid size={{ xs: 12, md: 2 }}>
            <TextField select fullWidth size="small" label="Öncelik" value={filters.priority}
              onChange={e => { setFilters({ priority: e.target.value as never }); setPage(0); }}>
              <MenuItem value="">Tümü</MenuItem>
              {TASK_PRIORITIES.map(p => <MenuItem key={p} value={p}>{p}</MenuItem>)}
            </TextField>
          </Grid>
        </Grid>
      </Card>

      <Card>
        <Table size="small">
          <TableHead>
            <TableRow sx={{ bgcolor: 'grey.50' }}>
              <TableCell sx={{ fontWeight: 700 }}>No</TableCell>
              <TableCell sx={{ fontWeight: 700 }}>Proje Adı</TableCell>
              <TableCell sx={{ fontWeight: 700 }}>Metodoloji</TableCell>
              <TableCell sx={{ fontWeight: 700 }}>PM</TableCell>
              <TableCell sx={{ fontWeight: 700 }}>Başlangıç</TableCell>
              <TableCell sx={{ fontWeight: 700 }}>Hedef Bitiş</TableCell>
              <TableCell sx={{ fontWeight: 700 }}>İlerleme</TableCell>
              <TableCell sx={{ fontWeight: 700 }}>Öncelik</TableCell>
              <TableCell sx={{ fontWeight: 700 }}>Durum</TableCell>
              <TableCell sx={{ fontWeight: 700 }} width={90}>İşlemler</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {pagedProjects.map(proj => (
              <TableRow
                key={proj.id}
                hover
                sx={{ cursor: 'pointer' }}
                onClick={() => navigate(`/projeler/${proj.id}`)}
              >
                <TableCell>
                  <Typography variant="body2" fontWeight={700} color="primary.main">
                    {proj.projectNo}
                  </Typography>
                </TableCell>
                <TableCell>
                  <Typography variant="body2" fontWeight={600} sx={{ maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {proj.name}
                  </Typography>
                </TableCell>
                <TableCell>
                  <Chip label={PROJECT_METHODOLOGY_LABELS[proj.methodology]} size="small" variant="outlined" />
                </TableCell>
                <TableCell>
                  <Typography variant="body2">{proj.projectManager || '—'}</Typography>
                </TableCell>
                <TableCell>
                  <Typography variant="body2">{proj.startDate ? new Date(proj.startDate).toLocaleDateString('tr-TR') : '—'}</Typography>
                </TableCell>
                <TableCell>
                  <Typography variant="body2">{proj.targetEndDate ? new Date(proj.targetEndDate).toLocaleDateString('tr-TR') : '—'}</Typography>
                </TableCell>
                <TableCell sx={{ minWidth: 120 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <LinearProgress
                      variant="determinate"
                      value={proj.completionPercentage}
                      sx={{ flex: 1, height: 6, borderRadius: 3 }}
                      color={proj.completionPercentage >= 100 ? 'success' : 'primary'}
                    />
                    <Typography variant="caption">{proj.completionPercentage}%</Typography>
                  </Box>
                </TableCell>
                <TableCell>
                  <Chip label={proj.priority} color={PRIORITY_COLORS[proj.priority]} size="small" />
                </TableCell>
                <TableCell>
                  <Chip label={proj.status} color={PROJECT_STATUS_COLORS[proj.status]} size="small" />
                </TableCell>
                <TableCell onClick={e => e.stopPropagation()}>
                  <Tooltip title="Düzenle">
                    <IconButton size="small" onClick={() => { setEditProject(proj); setFormOpen(true); }}>
                      <EditIcon fontSize="small" />
                    </IconButton>
                  </Tooltip>
                  <Tooltip title="Sil">
                    <IconButton size="small" color="error" onClick={() => setDeleteId(proj.id)}>
                      <DeleteIcon fontSize="small" />
                    </IconButton>
                  </Tooltip>
                </TableCell>
              </TableRow>
            ))}
            {pagedProjects.length === 0 && (
              <TableRow>
                <TableCell colSpan={10} align="center" sx={{ py: 4 }}>
                  <Typography color="text.secondary">Proje bulunamadı</Typography>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
        <TablePagination
          component="div"
          count={projects.length}
          page={page}
          onPageChange={(_, p) => setPage(p)}
          rowsPerPage={rowsPerPage}
          onRowsPerPageChange={e => { setRowsPerPage(parseInt(e.target.value, 10)); setPage(0); }}
          rowsPerPageOptions={[10, 25, 50]}
          labelRowsPerPage="Sayfa başına:"
          labelDisplayedRows={({ from, to, count }) => `${from}-${to} / ${count}`}
        />
      </Card>

      <ProjectFormDialog
        open={formOpen}
        onClose={() => setFormOpen(false)}
        initialData={editProject}
      />

      <ConfirmDialog
        open={!!deleteId}
        title="Projeyi Sil"
        message="Bu projeyi ve tüm verilerini silmek istediğinizden emin misiniz?"
        onConfirm={() => { if (deleteId) deleteProject(deleteId); setDeleteId(null); }}
        onCancel={() => setDeleteId(null)}
      />
    </Box>
  );
}
