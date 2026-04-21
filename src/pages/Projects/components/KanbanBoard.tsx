import { useState } from 'react';
import {
  Box, Card, CardContent, Typography, Chip, IconButton, Tooltip,
  Badge, Button,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import type { Project, ProjectTask, KanbanColumn } from '../../../types/project.types';
import { PRIORITY_COLORS } from '../../../utils/constants';
import TaskDialog from './TaskDialog';

interface Props {
  project: Project;
  onAddTask: (task: Omit<ProjectTask, 'id' | 'createdAt'>) => void;
  onUpdateTask: (taskId: string, data: Partial<ProjectTask>) => void;
}

export default function KanbanBoard({ project, onAddTask, onUpdateTask }: Props) {
  const [addingColumn, setAddingColumn] = useState<KanbanColumn | null>(null);
  const [editingTask, setEditingTask] = useState<ProjectTask | null>(null);

  const getColumnTasks = (columnId: string) =>
    project.tasks.filter(t => t.columnId === columnId);

  const sortedColumns = [...project.kanbanColumns].sort((a, b) => a.order - b.order);

  const moveTaskLeft = (task: ProjectTask) => {
    const idx = sortedColumns.findIndex(c => c.id === task.columnId);
    if (idx > 0) onUpdateTask(task.id, { columnId: sortedColumns[idx - 1].id });
  };

  const moveTaskRight = (task: ProjectTask) => {
    const idx = sortedColumns.findIndex(c => c.id === task.columnId);
    if (idx < sortedColumns.length - 1) onUpdateTask(task.id, { columnId: sortedColumns[idx + 1].id });
  };

  return (
    <Box sx={{ overflowX: 'auto' }}>
      <Box sx={{ display: 'flex', gap: 2, minWidth: sortedColumns.length * 280 + 'px', pb: 2 }}>
        {sortedColumns.map(col => {
          const tasks = getColumnTasks(col.id);
          const isOverLimit = col.wipLimit > 0 && tasks.length > col.wipLimit;

          return (
            <Box key={col.id} sx={{ width: 280, flexShrink: 0 }}>
              <Box sx={{
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                p: 1.5, bgcolor: col.color + '22', borderRadius: 2, mb: 1,
                border: `2px solid ${col.color}44`,
              }}>
                <Typography variant="subtitle2" fontWeight={700}>{col.name}</Typography>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Badge
                    badgeContent={tasks.length}
                    color={isOverLimit ? 'error' : 'primary'}
                  >
                    <Box sx={{ width: 16, height: 16 }} />
                  </Badge>
                  {col.wipLimit > 0 && (
                    <Typography variant="caption" color={isOverLimit ? 'error.main' : 'text.secondary'}>
                      WIP: {col.wipLimit}
                    </Typography>
                  )}
                </Box>
              </Box>

              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                {tasks.map(task => (
                  <Card
                    key={task.id}
                    sx={{ cursor: 'pointer', '&:hover': { boxShadow: 3 } }}
                    onClick={() => setEditingTask(task)}
                  >
                    <CardContent sx={{ p: '10px !important' }}>
                      <Typography variant="body2" fontWeight={600} gutterBottom>
                        {task.title}
                      </Typography>
                      <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap', mb: 1 }}>
                        <Chip label={task.type} size="small" variant="outlined" />
                        <Chip label={task.priority} color={PRIORITY_COLORS[task.priority]} size="small" />
                        {task.storyPoints > 0 && (
                          <Chip label={`${task.storyPoints}p`} size="small" />
                        )}
                      </Box>
                      {task.assignee && (
                        <Typography variant="caption" color="text.secondary">
                          👤 {task.assignee}
                        </Typography>
                      )}
                      <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 0.5 }}
                        onClick={e => e.stopPropagation()}>
                        <Tooltip title="Sola Taşı">
                          <IconButton size="small" onClick={() => moveTaskLeft(task)}>
                            <ArrowBackIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Sağa Taşı">
                          <IconButton size="small" onClick={() => moveTaskRight(task)}>
                            <ArrowForwardIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                      </Box>
                    </CardContent>
                  </Card>
                ))}

                <Button
                  size="small"
                  startIcon={<AddIcon />}
                  variant="outlined"
                  sx={{ borderStyle: 'dashed' }}
                  onClick={() => setAddingColumn(col)}
                >
                  Görev Ekle
                </Button>
              </Box>
            </Box>
          );
        })}
      </Box>

      <TaskDialog
        open={!!addingColumn}
        onClose={() => setAddingColumn(null)}
        onSubmit={(task) => onAddTask({ ...task, columnId: addingColumn?.id ?? '' })}
        columns={project.kanbanColumns}
      />

      <TaskDialog
        open={!!editingTask}
        onClose={() => setEditingTask(null)}
        onSubmit={(task) => { if (editingTask) onUpdateTask(editingTask.id, task); }}
        initialData={editingTask}
        columns={project.kanbanColumns}
      />
    </Box>
  );
}
