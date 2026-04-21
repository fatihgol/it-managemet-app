import { useState } from 'react';
import {
  Box, Card, CardContent, Typography, Chip, LinearProgress, Button,
  Table, TableHead, TableRow, TableCell, TableBody, IconButton, Tooltip, TextField, MenuItem,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import EditIcon from '@mui/icons-material/Edit';
import SaveIcon from '@mui/icons-material/Save';
import CancelIcon from '@mui/icons-material/Cancel';
import type { Project, ProjectTask, WaterfallPhase, PhaseStatus } from '../../../types/project.types';
import { PRIORITY_COLORS } from '../../../utils/constants';
import TaskDialog from './TaskDialog';

const PHASE_STATUSES: PhaseStatus[] = ['Planlandı', 'Devam Ediyor', 'Tamamlandı', 'Beklemede', 'Engellendi'];
const PHASE_COLORS: Record<PhaseStatus, 'default' | 'info' | 'success' | 'warning' | 'error'> = {
  'Planlandı': 'default',
  'Devam Ediyor': 'info',
  'Tamamlandı': 'success',
  'Beklemede': 'warning',
  'Engellendi': 'error',
};

interface Props {
  project: Project;
  onAddTask: (task: Omit<ProjectTask, 'id' | 'createdAt'>) => void;
  onUpdatePhase: (phaseId: string, data: Partial<WaterfallPhase>) => void;
}

export default function WaterfallTimeline({ project, onAddTask, onUpdatePhase }: Props) {
  const [editingPhase, setEditingPhase] = useState<string | null>(null);
  const [editData, setEditData] = useState<Partial<WaterfallPhase>>({});
  const [addingTaskPhase, setAddingTaskPhase] = useState<string | null>(null);

  const sortedPhases = [...project.phases].sort((a, b) => a.order - b.order);

  const startEdit = (phase: WaterfallPhase) => {
    setEditingPhase(phase.id);
    setEditData({ ...phase });
  };

  const saveEdit = (phaseId: string) => {
    onUpdatePhase(phaseId, editData);
    setEditingPhase(null);
  };

  return (
    <Box>
      {sortedPhases.map((phase, idx) => {
        const phaseTasks = project.tasks.filter(t => t.phaseId === phase.id);
        const isEditing = editingPhase === phase.id;

        return (
          <Card key={phase.id} sx={{ mb: 2 }}>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 2, mb: 1 }}>
                <Box sx={{
                  width: 32, height: 32, borderRadius: '50%', bgcolor: 'primary.main',
                  color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontWeight: 700, flexShrink: 0,
                }}>
                  {idx + 1}
                </Box>
                <Box sx={{ flex: 1 }}>
                  {isEditing ? (
                    <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', alignItems: 'center' }}>
                      <TextField size="small" label="Faz Adı" value={editData.name ?? ''}
                        onChange={e => setEditData(prev => ({ ...prev, name: e.target.value }))} />
                      <TextField select size="small" label="Durum" value={editData.status ?? 'Planlandı'}
                        onChange={e => setEditData(prev => ({ ...prev, status: e.target.value as PhaseStatus }))}>
                        {PHASE_STATUSES.map(s => <MenuItem key={s} value={s}>{s}</MenuItem>)}
                      </TextField>
                      <TextField size="small" type="date" label="Başlangıç"
                        value={editData.startDate?.substring(0, 10) ?? ''}
                        onChange={e => setEditData(prev => ({ ...prev, startDate: e.target.value }))}
                        InputLabelProps={{ shrink: true }} />
                      <TextField size="small" type="date" label="Bitiş"
                        value={editData.endDate?.substring(0, 10) ?? ''}
                        onChange={e => setEditData(prev => ({ ...prev, endDate: e.target.value }))}
                        InputLabelProps={{ shrink: true }} />
                      <TextField size="small" type="number" label="%" inputProps={{ min: 0, max: 100 }}
                        value={editData.completionPercentage ?? 0}
                        onChange={e => setEditData(prev => ({ ...prev, completionPercentage: parseInt(e.target.value) || 0 }))}
                        sx={{ width: 70 }} />
                      <IconButton size="small" color="primary" onClick={() => saveEdit(phase.id)}>
                        <SaveIcon fontSize="small" />
                      </IconButton>
                      <IconButton size="small" onClick={() => setEditingPhase(null)}>
                        <CancelIcon fontSize="small" />
                      </IconButton>
                    </Box>
                  ) : (
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
                      <Typography variant="subtitle1" fontWeight={700}>{phase.name}</Typography>
                      <Chip label={phase.status} color={PHASE_COLORS[phase.status]} size="small" />
                      {phase.startDate && (
                        <Typography variant="caption" color="text.secondary">
                          {new Date(phase.startDate).toLocaleDateString('tr-TR')}
                          {phase.endDate && ` → ${new Date(phase.endDate).toLocaleDateString('tr-TR')}`}
                        </Typography>
                      )}
                      <Tooltip title="Düzenle">
                        <IconButton size="small" onClick={() => startEdit(phase)}>
                          <EditIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    </Box>
                  )}

                  {!isEditing && (
                    <Box sx={{ mt: 1 }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
                        <LinearProgress
                          variant="determinate"
                          value={phase.completionPercentage}
                          sx={{ flex: 1, height: 6, borderRadius: 3 }}
                        />
                        <Typography variant="caption">{phase.completionPercentage}%</Typography>
                      </Box>
                      {phase.deliverables && (
                        <Typography variant="caption" color="text.secondary">
                          Çıktılar: {phase.deliverables}
                        </Typography>
                      )}
                    </Box>
                  )}
                </Box>
              </Box>

              {/* Faz görevleri */}
              {phaseTasks.length > 0 && (
                <Box sx={{ mt: 2, ml: 5 }}>
                  <Table size="small">
                    <TableHead>
                      <TableRow>
                        <TableCell sx={{ fontWeight: 700 }}>Görev</TableCell>
                        <TableCell sx={{ fontWeight: 700 }}>Öncelik</TableCell>
                        <TableCell sx={{ fontWeight: 700 }}>Atanan</TableCell>
                        <TableCell sx={{ fontWeight: 700 }}>Durum</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {phaseTasks.map(task => (
                        <TableRow key={task.id} hover>
                          <TableCell>{task.title}</TableCell>
                          <TableCell>
                            <Chip label={task.priority} color={PRIORITY_COLORS[task.priority]} size="small" />
                          </TableCell>
                          <TableCell>{task.assignee || '—'}</TableCell>
                          <TableCell>
                            <Chip label={task.status} size="small" variant="outlined" />
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </Box>
              )}

              <Box sx={{ mt: 1, ml: 5 }}>
                <Button size="small" startIcon={<AddIcon />} variant="outlined"
                  sx={{ borderStyle: 'dashed' }}
                  onClick={() => setAddingTaskPhase(phase.id)}>
                  Görev Ekle
                </Button>
              </Box>
            </CardContent>
          </Card>
        );
      })}

      <TaskDialog
        open={!!addingTaskPhase}
        onClose={() => setAddingTaskPhase(null)}
        onSubmit={(task) => onAddTask({ ...task, phaseId: addingTaskPhase ?? '' })}
        phases={project.phases}
      />
    </Box>
  );
}
