import { useState, useEffect } from 'react';
import { Grid, TextField, MenuItem } from '@mui/material';
import type { ProjectTask } from '../../../types/project.types';
import FormDialog from '../../../components/common/FormDialog';
import { TASK_STATUSES, TASK_TYPES, TASK_PRIORITIES } from '../../../utils/constants';

type FormData = Omit<ProjectTask, 'id' | 'createdAt'>;

function emptyTask(): FormData {
  return {
    title: '', description: '', type: 'Task', status: 'Yapılacak',
    priority: 'Orta', assignee: '', storyPoints: 0,
    estimatedHours: 0, actualHours: 0,
    phaseId: '', sprintId: '', columnId: '', epicId: '',
    tags: [], dueDate: '', completedAt: '',
  };
}

interface Props {
  open: boolean;
  onClose: () => void;
  onSubmit: (task: FormData) => void;
  initialData?: ProjectTask | null;
  columns?: { id: string; name: string }[];
  sprints?: { id: string; name: string }[];
  phases?: { id: string; name: string }[];
}

export default function TaskDialog({ open, onClose, onSubmit, initialData, columns, sprints, phases }: Props) {
  const [form, setForm] = useState<FormData>(emptyTask());

  useEffect(() => {
    if (initialData) {
      const { id, createdAt, ...rest } = initialData;
      void id; void createdAt;
      setForm(rest);
    } else {
      setForm(emptyTask());
    }
  }, [initialData, open]);

  const set = (field: keyof FormData, value: unknown) =>
    setForm(prev => ({ ...prev, [field]: value }));

  return (
    <FormDialog
      open={open}
      title={initialData ? 'Görevi Düzenle' : 'Yeni Görev'}
      onClose={onClose}
      onSubmit={() => { onSubmit(form); onClose(); }}
      maxWidth="sm"
    >
      <Grid container spacing={2}>
        <Grid size={{ xs: 12 }}>
          <TextField fullWidth label="Başlık *" value={form.title}
            onChange={e => set('title', e.target.value)} />
        </Grid>
        <Grid size={{ xs: 12 }}>
          <TextField fullWidth multiline rows={2} label="Açıklama" value={form.description}
            onChange={e => set('description', e.target.value)} />
        </Grid>
        <Grid size={{ xs: 12, md: 6 }}>
          <TextField select fullWidth label="Tip" value={form.type}
            onChange={e => set('type', e.target.value)}>
            {TASK_TYPES.map(t => <MenuItem key={t} value={t}>{t}</MenuItem>)}
          </TextField>
        </Grid>
        <Grid size={{ xs: 12, md: 6 }}>
          <TextField select fullWidth label="Durum" value={form.status}
            onChange={e => set('status', e.target.value)}>
            {TASK_STATUSES.map(s => <MenuItem key={s} value={s}>{s}</MenuItem>)}
          </TextField>
        </Grid>
        <Grid size={{ xs: 12, md: 6 }}>
          <TextField select fullWidth label="Öncelik" value={form.priority}
            onChange={e => set('priority', e.target.value)}>
            {TASK_PRIORITIES.map(p => <MenuItem key={p} value={p}>{p}</MenuItem>)}
          </TextField>
        </Grid>
        <Grid size={{ xs: 12, md: 6 }}>
          <TextField fullWidth label="Atanan" value={form.assignee}
            onChange={e => set('assignee', e.target.value)} />
        </Grid>
        <Grid size={{ xs: 12, md: 4 }}>
          <TextField fullWidth type="number" label="Story Points" value={form.storyPoints}
            onChange={e => set('storyPoints', parseInt(e.target.value) || 0)} />
        </Grid>
        <Grid size={{ xs: 12, md: 4 }}>
          <TextField fullWidth type="number" label="Tahmini Saat" value={form.estimatedHours}
            onChange={e => set('estimatedHours', parseFloat(e.target.value) || 0)} />
        </Grid>
        <Grid size={{ xs: 12, md: 4 }}>
          <TextField fullWidth type="date" label="Son Tarih"
            value={form.dueDate ? form.dueDate.substring(0, 10) : ''}
            onChange={e => set('dueDate', e.target.value)}
            InputLabelProps={{ shrink: true }} />
        </Grid>
        {columns && columns.length > 0 && (
          <Grid size={{ xs: 12, md: 6 }}>
            <TextField select fullWidth label="Kanban Sütunu" value={form.columnId}
              onChange={e => set('columnId', e.target.value)}>
              <MenuItem value="">Seçiniz</MenuItem>
              {columns.map(c => <MenuItem key={c.id} value={c.id}>{c.name}</MenuItem>)}
            </TextField>
          </Grid>
        )}
        {sprints && sprints.length > 0 && (
          <Grid size={{ xs: 12, md: 6 }}>
            <TextField select fullWidth label="Sprint" value={form.sprintId}
              onChange={e => set('sprintId', e.target.value)}>
              <MenuItem value="">Backlog</MenuItem>
              {sprints.map(s => <MenuItem key={s.id} value={s.id}>{s.name}</MenuItem>)}
            </TextField>
          </Grid>
        )}
        {phases && phases.length > 0 && (
          <Grid size={{ xs: 12, md: 6 }}>
            <TextField select fullWidth label="Faz" value={form.phaseId}
              onChange={e => set('phaseId', e.target.value)}>
              <MenuItem value="">Seçiniz</MenuItem>
              {phases.map(p => <MenuItem key={p.id} value={p.id}>{p.name}</MenuItem>)}
            </TextField>
          </Grid>
        )}
      </Grid>
    </FormDialog>
  );
}
