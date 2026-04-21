import { useState } from 'react';
import {
  Box, Card, CardContent, Typography, Chip, LinearProgress,
  Button, Table, TableHead, TableRow, TableCell, TableBody, IconButton, Tooltip,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import CheckIcon from '@mui/icons-material/Check';
import type { Project, ProjectTask } from '../../../types/project.types';
import { PRIORITY_COLORS, TASK_STATUSES } from '../../../utils/constants';
import TaskDialog from './TaskDialog';

interface Props {
  project: Project;
  onAddTask: (task: Omit<ProjectTask, 'id' | 'createdAt'>) => void;
  onUpdateTask: (taskId: string, data: Partial<ProjectTask>) => void;
  onActivateSprint: (sprintId: string) => void;
}

export default function SprintBoard({ project, onAddTask, onUpdateTask, onActivateSprint }: Props) {
  const [addingSprintId, setAddingSprintId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'board' | 'backlog'>('board');

  const activeSprint = project.sprints.find(s => s.status === 'Aktif');
  const backlogTasks = project.tasks.filter(t => !t.sprintId || project.backlogIds.includes(t.id));
  const activeTasks = activeSprint
    ? project.tasks.filter(t => t.sprintId === activeSprint.id)
    : [];

  const tasksByStatus = TASK_STATUSES.reduce((acc, status) => {
    acc[status] = activeTasks.filter(t => t.status === status);
    return acc;
  }, {} as Record<string, ProjectTask[]>);

  const completedPoints = activeSprint
    ? project.tasks
        .filter(t => t.sprintId === activeSprint.id && t.status === 'Tamamlandı')
        .reduce((sum, t) => sum + t.storyPoints, 0)
    : 0;

  return (
    <Box>
      <Box sx={{ display: 'flex', gap: 1, mb: 2 }}>
        <Button variant={activeTab === 'board' ? 'contained' : 'outlined'} size="small"
          onClick={() => setActiveTab('board')}>Sprint Panosu</Button>
        <Button variant={activeTab === 'backlog' ? 'contained' : 'outlined'} size="small"
          onClick={() => setActiveTab('backlog')}>Backlog</Button>
      </Box>

      {activeTab === 'board' && (
        <>
          {activeSprint ? (
            <>
              <Card sx={{ mb: 2, bgcolor: 'primary.50' }}>
                <CardContent sx={{ pb: '12px !important' }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flexWrap: 'wrap' }}>
                    <Typography variant="subtitle1" fontWeight={700}>
                      {activeSprint.name}
                    </Typography>
                    <Chip label="Aktif" color="success" size="small" />
                    <Typography variant="body2" color="text.secondary">
                      {activeSprint.startDate && new Date(activeSprint.startDate).toLocaleDateString('tr-TR')}
                      {' → '}
                      {activeSprint.endDate && new Date(activeSprint.endDate).toLocaleDateString('tr-TR')}
                    </Typography>
                    <Box sx={{ flex: 1, minWidth: 200 }}>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                        <Typography variant="caption">
                          {completedPoints} / {activeSprint.storyPoints} puan
                        </Typography>
                      </Box>
                      <LinearProgress
                        variant="determinate"
                        value={activeSprint.storyPoints > 0 ? (completedPoints / activeSprint.storyPoints) * 100 : 0}
                        sx={{ height: 6, borderRadius: 3 }}
                      />
                    </Box>
                  </Box>
                </CardContent>
              </Card>

              <Box sx={{ overflowX: 'auto' }}>
                <Box sx={{ display: 'flex', gap: 2, minWidth: '900px', pb: 2 }}>
                  {['Yapılacak', 'Devam Ediyor', 'İnceleme', 'Tamamlandı'].map(status => (
                    <Box key={status} sx={{ flex: 1, minWidth: 200 }}>
                      <Box sx={{ p: 1, bgcolor: 'grey.100', borderRadius: 1, mb: 1, textAlign: 'center' }}>
                        <Typography variant="subtitle2" fontWeight={700}>{status}</Typography>
                        <Typography variant="caption" color="text.secondary">
                          {tasksByStatus[status]?.length ?? 0} görev
                        </Typography>
                      </Box>
                      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                        {(tasksByStatus[status] ?? []).map(task => (
                          <Card key={task.id} variant="outlined">
                            <CardContent sx={{ p: '8px !important' }}>
                              <Typography variant="body2" fontWeight={600}>{task.title}</Typography>
                              <Box sx={{ display: 'flex', gap: 0.5, mt: 0.5, flexWrap: 'wrap' }}>
                                <Chip label={task.type} size="small" variant="outlined" />
                                <Chip label={task.priority} color={PRIORITY_COLORS[task.priority]} size="small" />
                                {task.storyPoints > 0 && <Chip label={`${task.storyPoints}p`} size="small" />}
                              </Box>
                              {task.assignee && (
                                <Typography variant="caption" color="text.secondary">👤 {task.assignee}</Typography>
                              )}
                              <Box sx={{ display: 'flex', gap: 0.5, mt: 0.5, flexWrap: 'wrap' }}>
                                {TASK_STATUSES.filter(s => s !== status && s !== 'İptal').map(s => (
                                  <Chip key={s} label={`→ ${s}`} size="small" variant="outlined"
                                    sx={{ cursor: 'pointer', fontSize: '0.65rem' }}
                                    onClick={() => onUpdateTask(task.id, { status: s })} />
                                ))}
                              </Box>
                            </CardContent>
                          </Card>
                        ))}
                        <Button size="small" startIcon={<AddIcon />} variant="outlined"
                          sx={{ borderStyle: 'dashed' }}
                          onClick={() => setAddingSprintId(activeSprint.id)}>
                          Ekle
                        </Button>
                      </Box>
                    </Box>
                  ))}
                </Box>
              </Box>
            </>
          ) : (
            <Card sx={{ p: 3, textAlign: 'center' }}>
              <Typography variant="body1" color="text.secondary" gutterBottom>
                Aktif sprint bulunmuyor.
              </Typography>
              {project.sprints.length > 0 && (
                <Button variant="contained" startIcon={<PlayArrowIcon />}
                  onClick={() => onActivateSprint(project.sprints[project.sprints.length - 1].id)}>
                  Son Sprinti Başlat
                </Button>
              )}
            </Card>
          )}
        </>
      )}

      {activeTab === 'backlog' && (
        <>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
            <Typography variant="subtitle1" fontWeight={700}>
              Product Backlog ({backlogTasks.length} görev)
            </Typography>
            <Button size="small" startIcon={<AddIcon />} variant="outlined"
              onClick={() => setAddingSprintId('backlog')}>
              Görev Ekle
            </Button>
          </Box>

          {project.sprints.length > 0 && (
            <Box sx={{ mb: 2 }}>
              {project.sprints.map(sprint => (
                <Card key={sprint.id} sx={{ mb: 1 }}>
                  <CardContent sx={{ pb: '12px !important' }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                      <Typography variant="subtitle2" fontWeight={700}>{sprint.name}</Typography>
                      <Chip label={sprint.status} size="small"
                        color={sprint.status === 'Aktif' ? 'success' : sprint.status === 'Tamamlandı' ? 'default' : 'info'} />
                      <Typography variant="caption" color="text.secondary">
                        {sprint.storyPoints} puan · {project.tasks.filter(t => t.sprintId === sprint.id).length} görev
                      </Typography>
                      {sprint.status === 'Planlandı' && (
                        <Tooltip title="Başlat">
                          <IconButton size="small" color="success" onClick={() => onActivateSprint(sprint.id)}>
                            <PlayArrowIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                      )}
                      {sprint.status === 'Aktif' && (
                        <Tooltip title="Tamamla">
                          <IconButton size="small" color="primary">
                            <CheckIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                      )}
                    </Box>
                  </CardContent>
                </Card>
              ))}
            </Box>
          )}

          <Table size="small">
            <TableHead>
              <TableRow sx={{ bgcolor: 'grey.50' }}>
                <TableCell sx={{ fontWeight: 700 }}>Başlık</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Tip</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Öncelik</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Puan</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Durum</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {backlogTasks.map(task => (
                <TableRow key={task.id} hover>
                  <TableCell>{task.title}</TableCell>
                  <TableCell><Chip label={task.type} size="small" variant="outlined" /></TableCell>
                  <TableCell><Chip label={task.priority} color={PRIORITY_COLORS[task.priority]} size="small" /></TableCell>
                  <TableCell>{task.storyPoints || '—'}</TableCell>
                  <TableCell><Chip label={task.status} size="small" /></TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </>
      )}

      <TaskDialog
        open={!!addingSprintId}
        onClose={() => setAddingSprintId(null)}
        onSubmit={(task) => onAddTask({
          ...task,
          sprintId: addingSprintId !== 'backlog' ? (addingSprintId ?? '') : '',
        })}
        sprints={project.sprints}
      />
    </Box>
  );
}
