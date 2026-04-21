import { useState } from 'react';
import {
  Box, Card, CardContent, Typography, Chip, Table, TableHead, TableRow, TableCell, TableBody,
  IconButton, Tooltip, Button,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import { v4 as uuidv4 } from 'uuid';
import type { ProjectRisk, RiskLevel } from '../../../types/project.types';
import FormDialog from '../../../components/common/FormDialog';
import { Grid, TextField, MenuItem } from '@mui/material';

const RISK_LEVELS: RiskLevel[] = ['Düşük', 'Orta', 'Yüksek', 'Kritik'];
const RISK_STATUS_OPTIONS = ['Açık', 'İzleniyor', 'Azaltıldı', 'Kapatıldı'] as const;
type RiskStatus = typeof RISK_STATUS_OPTIONS[number];

const RISK_COLORS: Record<RiskLevel, 'default' | 'info' | 'warning' | 'error'> = {
  'Düşük': 'default',
  'Orta': 'info',
  'Yüksek': 'warning',
  'Kritik': 'error',
};

const RISK_STATUS_COLORS: Record<RiskStatus, 'default' | 'info' | 'warning' | 'success' | 'error'> = {
  'Açık': 'error',
  'İzleniyor': 'warning',
  'Azaltıldı': 'info',
  'Kapatıldı': 'success',
};

function emptyRisk(): Omit<ProjectRisk, 'id'> {
  return {
    title: '', description: '',
    probability: 'Orta', impact: 'Orta', score: 4,
    status: 'Açık', mitigation: '', owner: '', dueDate: '',
  };
}

interface Props {
  risks: ProjectRisk[];
  onAdd: (risk: ProjectRisk) => void;
  onUpdate: (risk: ProjectRisk) => void;
  onDelete: (id: string) => void;
}

export default function RiskMatrix({ risks, onAdd, onUpdate, onDelete }: Props) {
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<ProjectRisk | null>(null);
  const [form, setForm] = useState<Omit<ProjectRisk, 'id'>>(emptyRisk());

  const levelValue: Record<RiskLevel, number> = { 'Düşük': 1, 'Orta': 2, 'Yüksek': 3, 'Kritik': 4 };

  const set = (field: keyof typeof form, value: unknown) =>
    setForm(prev => {
      const updated = { ...prev, [field]: value };
      if (field === 'probability' || field === 'impact') {
        updated.score = levelValue[updated.probability] * levelValue[updated.impact];
      }
      return updated;
    });

  const openAdd = () => {
    setEditing(null);
    setForm(emptyRisk());
    setFormOpen(true);
  };

  const openEdit = (risk: ProjectRisk) => {
    setEditing(risk);
    const { id, ...rest } = risk;
    void id;
    setForm(rest);
    setFormOpen(true);
  };

  const handleSubmit = () => {
    if (editing) {
      onUpdate({ ...form, id: editing.id });
    } else {
      onAdd({ ...form, id: uuidv4() });
    }
    setFormOpen(false);
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'flex-end', mb: 1 }}>
        <Button variant="outlined" startIcon={<AddIcon />} onClick={openAdd}>
          Risk Ekle
        </Button>
      </Box>

      <Card>
        <Table size="small">
          <TableHead>
            <TableRow sx={{ bgcolor: 'grey.50' }}>
              <TableCell sx={{ fontWeight: 700 }}>Risk</TableCell>
              <TableCell sx={{ fontWeight: 700 }}>Olasılık</TableCell>
              <TableCell sx={{ fontWeight: 700 }}>Etki</TableCell>
              <TableCell sx={{ fontWeight: 700 }}>Skor</TableCell>
              <TableCell sx={{ fontWeight: 700 }}>Durum</TableCell>
              <TableCell sx={{ fontWeight: 700 }}>Sahip</TableCell>
              <TableCell sx={{ fontWeight: 700 }}>Azaltma</TableCell>
              <TableCell width={80}>İşlem</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {risks.map(risk => (
              <TableRow key={risk.id} hover>
                <TableCell>
                  <Typography variant="body2" fontWeight={600}>{risk.title}</Typography>
                </TableCell>
                <TableCell>
                  <Chip label={risk.probability} color={RISK_COLORS[risk.probability]} size="small" />
                </TableCell>
                <TableCell>
                  <Chip label={risk.impact} color={RISK_COLORS[risk.impact]} size="small" />
                </TableCell>
                <TableCell>
                  <Typography variant="body2" fontWeight={700}
                    color={risk.score >= 9 ? 'error.main' : risk.score >= 6 ? 'warning.main' : 'text.primary'}>
                    {risk.score}
                  </Typography>
                </TableCell>
                <TableCell>
                  <Chip label={risk.status} color={RISK_STATUS_COLORS[risk.status as RiskStatus]} size="small" />
                </TableCell>
                <TableCell>
                  <Typography variant="body2">{risk.owner || '—'}</Typography>
                </TableCell>
                <TableCell>
                  <Typography variant="body2" sx={{ maxWidth: 150, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {risk.mitigation || '—'}
                  </Typography>
                </TableCell>
                <TableCell>
                  <Tooltip title="Düzenle">
                    <IconButton size="small" onClick={() => openEdit(risk)}>
                      <EditIcon fontSize="small" />
                    </IconButton>
                  </Tooltip>
                  <Tooltip title="Sil">
                    <IconButton size="small" color="error" onClick={() => onDelete(risk.id)}>
                      <DeleteIcon fontSize="small" />
                    </IconButton>
                  </Tooltip>
                </TableCell>
              </TableRow>
            ))}
            {risks.length === 0 && (
              <TableRow>
                <TableCell colSpan={8} align="center" sx={{ py: 3 }}>
                  <Typography color="text.secondary">Risk kaydı yok</Typography>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </Card>

      <FormDialog open={formOpen} title={editing ? 'Riski Düzenle' : 'Yeni Risk'}
        onClose={() => setFormOpen(false)} onSubmit={handleSubmit} maxWidth="sm">
        <Grid container spacing={2}>
          <Grid size={{ xs: 12 }}>
            <TextField fullWidth label="Risk Başlığı *" value={form.title}
              onChange={e => set('title', e.target.value)} />
          </Grid>
          <Grid size={{ xs: 12 }}>
            <TextField fullWidth multiline rows={2} label="Açıklama" value={form.description}
              onChange={e => set('description', e.target.value)} />
          </Grid>
          <Grid size={{ xs: 12, md: 6 }}>
            <TextField select fullWidth label="Olasılık" value={form.probability}
              onChange={e => set('probability', e.target.value)}>
              {RISK_LEVELS.map(l => <MenuItem key={l} value={l}>{l}</MenuItem>)}
            </TextField>
          </Grid>
          <Grid size={{ xs: 12, md: 6 }}>
            <TextField select fullWidth label="Etki" value={form.impact}
              onChange={e => set('impact', e.target.value)}>
              {RISK_LEVELS.map(l => <MenuItem key={l} value={l}>{l}</MenuItem>)}
            </TextField>
          </Grid>
          <Grid size={{ xs: 12, md: 6 }}>
            <TextField select fullWidth label="Durum" value={form.status}
              onChange={e => set('status', e.target.value)}>
              {RISK_STATUS_OPTIONS.map(s => <MenuItem key={s} value={s}>{s}</MenuItem>)}
            </TextField>
          </Grid>
          <Grid size={{ xs: 12, md: 6 }}>
            <TextField fullWidth label="Risk Sahibi" value={form.owner}
              onChange={e => set('owner', e.target.value)} />
          </Grid>
          <Grid size={{ xs: 12 }}>
            <TextField fullWidth multiline rows={2} label="Azaltma Planı" value={form.mitigation}
              onChange={e => set('mitigation', e.target.value)} />
          </Grid>
          <Grid size={{ xs: 12, md: 6 }}>
            <Box sx={{ p: 2, bgcolor: 'grey.50', borderRadius: 1, textAlign: 'center' }}>
              <Typography variant="caption" color="text.secondary">Risk Skoru</Typography>
              <Typography variant="h4" fontWeight={700}
                color={form.score >= 9 ? 'error.main' : form.score >= 6 ? 'warning.main' : 'text.primary'}>
                {form.score}
              </Typography>
              <Typography variant="caption" color="text.secondary">/ 16</Typography>
            </Box>
          </Grid>
        </Grid>
      </FormDialog>
    </Box>
  );
}

void CardContent;
