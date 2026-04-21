import { useState, useEffect } from 'react';
import {
  Grid, TextField, MenuItem, ToggleButtonGroup,
  Typography, Box, Chip,
} from '@mui/material';
import type { Project, ProjectMethodology } from '../../../types/project.types';
import { useProjects, buildDefaultColumns, buildDefaultPhases } from '../../../hooks/useProjects';
import { useSuppliers } from '../../../hooks/useSuppliers';
import { useInventory } from '../../../hooks/useInventory';
import FormDialog from '../../../components/common/FormDialog';
import {
  PROJECT_METHODOLOGIES, PROJECT_METHODOLOGY_LABELS, PROJECT_STATUSES, TASK_PRIORITIES,
} from '../../../utils/constants';

type FormData = Omit<Project, 'id' | 'projectNo' | 'createdAt' | 'updatedAt'>;

function emptyForm(methodology: ProjectMethodology = 'Kanban'): FormData {
  const isKanban = ['Kanban', 'Scrumban', 'Agile', 'Scrum'].includes(methodology);
  const isWaterfall = ['Waterfall', 'Prince2', 'PMBoK'].includes(methodology);
  return {
    name: '', description: '',
    methodology,
    status: 'Planlama', priority: 'Orta',
    projectManager: '', sponsor: '', members: [],
    startDate: '', targetEndDate: '', actualEndDate: '',
    budget: '', currency: 'TRY',
    supplierId: '', supplierName: '',
    inventoryIds: [], inventoryNames: [],
    phases: isWaterfall ? buildDefaultPhases() : [],
    sprints: [], sprintDuration: 14, backlogIds: [],
    kanbanColumns: isKanban ? buildDefaultColumns() : [],
    tasks: [],
    risks: [], milestones: [],
    goals: '', scope: '', outOfScope: '', successCriteria: '',
    completionPercentage: 0,
    sourceRequestId: '', sourceRequestNo: '',
    changeIds: [], changeNos: [],
    relatedIncidentIds: [],
  };
}

interface Props {
  open: boolean;
  onClose: () => void;
  initialData?: Project | null;
}

export default function ProjectFormDialog({ open, onClose, initialData }: Props) {
  const { addProject, updateProject } = useProjects();
  const { suppliers } = useSuppliers();
  const { items: inventoryItems } = useInventory();
  const [form, setForm] = useState<FormData>(emptyForm());

  useEffect(() => {
    if (initialData) {
      const { id, projectNo, createdAt, updatedAt, ...rest } = initialData;
      void id; void projectNo; void createdAt; void updatedAt;
      setForm(rest);
    } else {
      setForm(emptyForm());
    }
  }, [initialData, open]);

  const set = (field: keyof FormData, value: unknown) =>
    setForm(prev => ({ ...prev, [field]: value }));

  const handleMethodologyChange = (m: ProjectMethodology) => {
    const isKanban = ['Kanban', 'Scrumban', 'Agile', 'Scrum'].includes(m);
    const isWaterfall = ['Waterfall', 'Prince2', 'PMBoK'].includes(m);
    setForm(prev => ({
      ...prev,
      methodology: m,
      kanbanColumns: isKanban && prev.kanbanColumns.length === 0 ? buildDefaultColumns() : prev.kanbanColumns,
      phases: isWaterfall && prev.phases.length === 0 ? buildDefaultPhases() : prev.phases,
    }));
  };

  const handleSubmit = () => {
    if (initialData) {
      updateProject(initialData.id, form);
    } else {
      addProject(form);
    }
    onClose();
  };

  return (
    <FormDialog
      open={open}
      title={initialData ? 'Projeyi Düzenle' : 'Yeni Proje'}
      onClose={onClose}
      onSubmit={handleSubmit}
      maxWidth="md"
    >
      <Grid container spacing={2}>
        {/* Metodoloji seçimi */}
        <Grid size={{ xs: 12 }}>
          <Typography variant="subtitle2" fontWeight={700} gutterBottom>Proje Metodolojisi</Typography>
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
            {PROJECT_METHODOLOGIES.map(m => (
              <Chip
                key={m}
                label={PROJECT_METHODOLOGY_LABELS[m]}
                onClick={() => handleMethodologyChange(m)}
                color={form.methodology === m ? 'primary' : 'default'}
                variant={form.methodology === m ? 'filled' : 'outlined'}
                sx={{ cursor: 'pointer' }}
              />
            ))}
          </Box>
        </Grid>

        <Grid size={{ xs: 12 }}>
          <TextField fullWidth label="Proje Adı *" value={form.name}
            onChange={e => set('name', e.target.value)} />
        </Grid>
        <Grid size={{ xs: 12 }}>
          <TextField fullWidth multiline rows={2} label="Açıklama" value={form.description}
            onChange={e => set('description', e.target.value)} />
        </Grid>
        <Grid size={{ xs: 12, md: 6 }}>
          <TextField select fullWidth label="Durum" value={form.status}
            onChange={e => set('status', e.target.value)}>
            {PROJECT_STATUSES.map(s => <MenuItem key={s} value={s}>{s}</MenuItem>)}
          </TextField>
        </Grid>
        <Grid size={{ xs: 12, md: 6 }}>
          <TextField select fullWidth label="Öncelik" value={form.priority}
            onChange={e => set('priority', e.target.value)}>
            {TASK_PRIORITIES.map(p => <MenuItem key={p} value={p}>{p}</MenuItem>)}
          </TextField>
        </Grid>
        <Grid size={{ xs: 12, md: 6 }}>
          <TextField fullWidth label="Proje Yöneticisi" value={form.projectManager}
            onChange={e => set('projectManager', e.target.value)} />
        </Grid>
        <Grid size={{ xs: 12, md: 6 }}>
          <TextField fullWidth label="Sponsor" value={form.sponsor}
            onChange={e => set('sponsor', e.target.value)} />
        </Grid>
        <Grid size={{ xs: 12, md: 4 }}>
          <TextField fullWidth type="date" label="Başlangıç Tarihi"
            value={form.startDate ? form.startDate.substring(0, 10) : ''}
            onChange={e => set('startDate', e.target.value)}
            InputLabelProps={{ shrink: true }} />
        </Grid>
        <Grid size={{ xs: 12, md: 4 }}>
          <TextField fullWidth type="date" label="Hedef Bitiş"
            value={form.targetEndDate ? form.targetEndDate.substring(0, 10) : ''}
            onChange={e => set('targetEndDate', e.target.value)}
            InputLabelProps={{ shrink: true }} />
        </Grid>
        <Grid size={{ xs: 12, md: 4 }}>
          <TextField fullWidth label="İlerleme %" type="number"
            inputProps={{ min: 0, max: 100 }}
            value={form.completionPercentage}
            onChange={e => set('completionPercentage', parseInt(e.target.value) || 0)} />
        </Grid>
        <Grid size={{ xs: 12, md: 6 }}>
          <TextField fullWidth label="Bütçe" value={form.budget}
            onChange={e => set('budget', e.target.value)} />
        </Grid>
        <Grid size={{ xs: 12, md: 6 }}>
          <TextField select fullWidth label="Para Birimi" value={form.currency}
            onChange={e => set('currency', e.target.value)}>
            {['TRY', 'USD', 'EUR', 'GBP'].map(c => <MenuItem key={c} value={c}>{c}</MenuItem>)}
          </TextField>
        </Grid>
        <Grid size={{ xs: 12, md: 6 }}>
          <TextField select fullWidth label="Tedarikçi" value={form.supplierId}
            onChange={e => {
              const sup = suppliers.find(s => s.id === e.target.value);
              setForm(prev => ({ ...prev, supplierId: e.target.value, supplierName: sup?.ad ?? '' }));
            }}>
            <MenuItem value="">Yok</MenuItem>
            {suppliers.map(s => <MenuItem key={s.id} value={s.id}>{s.ad}</MenuItem>)}
          </TextField>
        </Grid>
        <Grid size={{ xs: 12 }}>
          <TextField fullWidth multiline rows={2} label="Hedefler" value={form.goals}
            onChange={e => set('goals', e.target.value)} />
        </Grid>
        <Grid size={{ xs: 12 }}>
          <TextField fullWidth multiline rows={2} label="Kapsam" value={form.scope}
            onChange={e => set('scope', e.target.value)} />
        </Grid>
        <Grid size={{ xs: 12 }}>
          <TextField fullWidth multiline rows={2} label="Kapsam Dışı" value={form.outOfScope}
            onChange={e => set('outOfScope', e.target.value)} />
        </Grid>
        <Grid size={{ xs: 12 }}>
          <TextField fullWidth multiline rows={2} label="Başarı Kriterleri" value={form.successCriteria}
            onChange={e => set('successCriteria', e.target.value)} />
        </Grid>
        {['Scrum', 'Agile', 'Scrumban'].includes(form.methodology) && (
          <Grid size={{ xs: 12, md: 4 }}>
            <TextField fullWidth type="number" label="Sprint Süresi (gün)" value={form.sprintDuration}
              inputProps={{ min: 7, max: 30 }}
              onChange={e => set('sprintDuration', parseInt(e.target.value) || 14)} />
          </Grid>
        )}
      </Grid>
      {void inventoryItems}
      {void ToggleButtonGroup}
    </FormDialog>
  );
}
