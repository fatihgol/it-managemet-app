import { useState } from 'react';
import {
  Box, Card, CardContent, Typography, Chip, Grid, Button, Tabs, Tab,
  LinearProgress, Divider, IconButton, Alert, Table, TableHead, TableRow,
  TableCell, TableBody, Paper,
} from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import EditIcon from '@mui/icons-material/Edit';
import ChangeCircleIcon from '@mui/icons-material/ChangeCircle';
import { useParams, useNavigate } from 'react-router-dom';
import { useProjects } from '../../hooks/useProjects';
import {
  PROJECT_STATUS_COLORS, PROJECT_METHODOLOGY_LABELS, PRIORITY_COLORS,
} from '../../utils/constants';
import RelatedRecords from '../../components/common/RelatedRecords';
import type { RelatedRecord } from '../../components/common/RelatedRecords';
import ProjectFormDialog from './components/ProjectFormDialog';
import KanbanBoard from './components/KanbanBoard';
import SprintBoard from './components/SprintBoard';
import WaterfallTimeline from './components/WaterfallTimeline';
import RiskMatrix from './components/RiskMatrix';
import type { ProjectTask, ProjectRisk } from '../../types/project.types';

interface TabPanelProps { children?: React.ReactNode; index: number; value: number; }
function TabPanel({ children, value, index }: TabPanelProps) {
  return value === index ? <Box sx={{ py: 2 }}>{children}</Box> : null;
}

export default function ProjectDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { getProjectById, updateProject, addTask, updateTask, activateSprint, updatePhase } = useProjects();
  const project = getProjectById(id ?? '');
  const [tab, setTab] = useState(0);
  const [editOpen, setEditOpen] = useState(false);

  if (!project) {
    return (
      <Box sx={{ p: 4 }}>
        <Alert severity="error">Proje bulunamadı.</Alert>
        <Button startIcon={<ArrowBackIcon />} onClick={() => navigate('/projeler')} sx={{ mt: 2 }}>
          Listeye Dön
        </Button>
      </Box>
    );
  }

  const isKanban = ['Kanban', 'Scrumban'].includes(project.methodology);
  const isScrum = ['Scrum', 'Agile', 'Scrumban'].includes(project.methodology);
  const isWaterfall = ['Waterfall', 'Prince2', 'PMBoK'].includes(project.methodology);

  const relatedRecords: RelatedRecord[] = [
    ...(project.sourceRequestId ? [{
      id: project.sourceRequestId, no: project.sourceRequestNo, title: 'Kaynak talep',
      type: 'request' as const, status: '', path: `/talepler/${project.sourceRequestId}`,
    }] : []),
    ...project.changeIds.map((cid, i) => ({
      id: cid, no: project.changeNos[i] ?? cid, title: 'Değişiklik talebi',
      type: 'change' as const, status: '', path: `/degisiklik-yonetimi/${cid}`,
    })),
  ];

  const handleAddTask = (task: Omit<ProjectTask, 'id' | 'createdAt'>) => {
    addTask(project.id, task);
  };

  const handleUpdateTask = (taskId: string, data: Partial<ProjectTask>) => {
    updateTask(project.id, taskId, data);
  };

  const handleRiskAdd = (risk: ProjectRisk) => {
    updateProject(project.id, { risks: [...project.risks, risk] });
  };

  const handleRiskUpdate = (risk: ProjectRisk) => {
    updateProject(project.id, { risks: project.risks.map(r => r.id === risk.id ? risk : r) });
  };

  const handleRiskDelete = (riskId: string) => {
    updateProject(project.id, { risks: project.risks.filter(r => r.id !== riskId) });
  };

  // Dynamic tab list
  const tabs: string[] = ['Genel Bakış', 'Ekip', 'Riskler', 'Belgeler', 'İlişkili Kayıtlar'];
  if (isWaterfall) tabs.push('Fazlar');
  if (isScrum) tabs.push('Sprint Panosu');
  if (isKanban) tabs.push('Kanban Panosu');

  return (
    <Box>
      {/* Header */}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 3, flexWrap: 'wrap' }}>
        <IconButton onClick={() => navigate('/projeler')}>
          <ArrowBackIcon />
        </IconButton>
        <Typography variant="h5" fontWeight={700} color="primary.main">{project.projectNo}</Typography>
        <Chip label={PROJECT_METHODOLOGY_LABELS[project.methodology]} variant="outlined" />
        <Chip label={project.priority} color={PRIORITY_COLORS[project.priority]} />
        <Chip label={project.status} color={PROJECT_STATUS_COLORS[project.status]} />
        <Box sx={{ flex: 1 }} />
        <Button startIcon={<EditIcon />} variant="outlined" onClick={() => setEditOpen(true)}>
          Düzenle
        </Button>
        <Button startIcon={<ChangeCircleIcon />} variant="outlined" color="info"
          onClick={() => navigate('/degisiklik-yonetimi', { state: { fromProjectId: project.id, fromProjectNo: project.projectNo } })}>
          Değişiklik Talebi Aç
        </Button>
      </Box>

      <Typography variant="h6" fontWeight={700} gutterBottom>{project.name}</Typography>

      {/* İlerleme bar */}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
        <LinearProgress
          variant="determinate"
          value={project.completionPercentage}
          sx={{ flex: 1, height: 10, borderRadius: 5 }}
        />
        <Typography variant="body2" fontWeight={700}>{project.completionPercentage}%</Typography>
      </Box>

      <Tabs value={tab} onChange={(_, v) => setTab(v)} sx={{ borderBottom: 1, borderColor: 'divider', mb: 2 }}
        variant="scrollable" scrollButtons="auto">
        {tabs.map((label, i) => <Tab key={i} label={label} />)}
      </Tabs>

      {/* Genel Bakış */}
      <TabPanel value={tab} index={0}>
        <Grid container spacing={3}>
          <Grid size={{ xs: 12, md: 8 }}>
            <Card sx={{ mb: 2 }}>
              <CardContent>
                <Typography variant="subtitle2" fontWeight={700} gutterBottom>Proje Bilgileri</Typography>
                <Grid container spacing={1}>
                  {[
                    ['Proje Yöneticisi', project.projectManager],
                    ['Sponsor', project.sponsor],
                    ['Başlangıç', project.startDate ? new Date(project.startDate).toLocaleDateString('tr-TR') : '—'],
                    ['Hedef Bitiş', project.targetEndDate ? new Date(project.targetEndDate).toLocaleDateString('tr-TR') : '—'],
                    ['Bütçe', project.budget ? `${project.budget} ${project.currency}` : '—'],
                    ['Metodoloji', PROJECT_METHODOLOGY_LABELS[project.methodology]],
                  ].map(([label, val]) => (
                    <Grid key={label} size={{ xs: 6, md: 4 }}>
                      <Typography variant="caption" color="text.secondary">{label}</Typography>
                      <Typography variant="body2" fontWeight={600}>{val}</Typography>
                    </Grid>
                  ))}
                </Grid>
                {project.description && (
                  <>
                    <Divider sx={{ my: 2 }} />
                    <Typography variant="body2">{project.description}</Typography>
                  </>
                )}
              </CardContent>
            </Card>

            {/* Milestone'lar */}
            {project.milestones.length > 0 && (
              <Card>
                <CardContent>
                  <Typography variant="subtitle2" fontWeight={700} gutterBottom>Milestone'lar</Typography>
                  {project.milestones.map(m => (
                    <Box key={m.id} sx={{ display: 'flex', alignItems: 'center', gap: 2, py: 0.5 }}>
                      <Chip label={m.status} size="small"
                        color={m.status === 'Tamamlandı' ? 'success' : m.status === 'Kaçırıldı' ? 'error' : 'default'} />
                      <Typography variant="body2" fontWeight={600}>{m.name}</Typography>
                      <Typography variant="caption" color="text.secondary">
                        {new Date(m.targetDate).toLocaleDateString('tr-TR')}
                      </Typography>
                    </Box>
                  ))}
                </CardContent>
              </Card>
            )}
          </Grid>
          <Grid size={{ xs: 12, md: 4 }}>
            <Card sx={{ mb: 2 }}>
              <CardContent>
                <Typography variant="subtitle2" fontWeight={700} gutterBottom>Görev Özeti</Typography>
                <Typography variant="body2">Toplam: {project.tasks.length}</Typography>
                <Typography variant="body2" color="success.main">
                  Tamamlanan: {project.tasks.filter(t => t.status === 'Tamamlandı').length}
                </Typography>
                <Typography variant="body2" color="primary.main">
                  Devam Eden: {project.tasks.filter(t => t.status === 'Devam Ediyor').length}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </TabPanel>

      {/* Ekip */}
      <TabPanel value={tab} index={1}>
        <Card>
          <CardContent>
            <Typography variant="subtitle2" fontWeight={700} gutterBottom>Proje Ekibi</Typography>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell sx={{ fontWeight: 700 }}>Ad</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Rol</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>E-posta</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Departman</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {project.projectManager && (
                  <TableRow>
                    <TableCell><Typography fontWeight={600}>{project.projectManager}</Typography></TableCell>
                    <TableCell><Chip label="PM" color="primary" size="small" /></TableCell>
                    <TableCell>—</TableCell>
                    <TableCell>—</TableCell>
                  </TableRow>
                )}
                {project.members.map(m => (
                  <TableRow key={m.id}>
                    <TableCell>{m.name}</TableCell>
                    <TableCell><Chip label={m.role} size="small" variant="outlined" /></TableCell>
                    <TableCell>{m.email}</TableCell>
                    <TableCell>{m.department}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </TabPanel>

      {/* Riskler */}
      <TabPanel value={tab} index={2}>
        <RiskMatrix
          risks={project.risks}
          onAdd={handleRiskAdd}
          onUpdate={handleRiskUpdate}
          onDelete={handleRiskDelete}
        />
      </TabPanel>

      {/* Belgeler */}
      <TabPanel value={tab} index={3}>
        <Grid container spacing={2}>
          {[
            ['Hedefler', project.goals],
            ['Kapsam', project.scope],
            ['Kapsam Dışı', project.outOfScope],
            ['Başarı Kriterleri', project.successCriteria],
          ].map(([label, val]) => (
            <Grid key={label} size={{ xs: 12, md: 6 }}>
              <Paper sx={{ p: 2 }}>
                <Typography variant="subtitle2" fontWeight={700} gutterBottom>{label}</Typography>
                <Typography variant="body2" color={val ? 'text.primary' : 'text.secondary'} sx={{ whiteSpace: 'pre-wrap' }}>
                  {val || 'Belirtilmemiş'}
                </Typography>
              </Paper>
            </Grid>
          ))}
        </Grid>
      </TabPanel>

      {/* İlişkili Kayıtlar */}
      <TabPanel value={tab} index={4}>
        <RelatedRecords records={relatedRecords} />
      </TabPanel>

      {/* Fazlar (Waterfall) */}
      {isWaterfall && (
        <TabPanel value={tab} index={5}>
          <WaterfallTimeline
            project={project}
            onAddTask={handleAddTask}
            onUpdatePhase={(phaseId, data) => updatePhase(project.id, phaseId, data)}
          />
        </TabPanel>
      )}

      {/* Sprint Panosu (Scrum/Agile) */}
      {isScrum && (
        <TabPanel value={tab} index={isWaterfall ? 6 : 5}>
          <SprintBoard
            project={project}
            onAddTask={handleAddTask}
            onUpdateTask={handleUpdateTask}
            onActivateSprint={(sprintId) => activateSprint(project.id, sprintId)}
          />
        </TabPanel>
      )}

      {/* Kanban Panosu */}
      {isKanban && (
        <TabPanel value={tab} index={isScrum && isWaterfall ? 7 : isScrum || isWaterfall ? 6 : 5}>
          <KanbanBoard
            project={project}
            onAddTask={handleAddTask}
            onUpdateTask={handleUpdateTask}
          />
        </TabPanel>
      )}

      <ProjectFormDialog
        open={editOpen}
        onClose={() => setEditOpen(false)}
        initialData={project}
      />
    </Box>
  );
}
