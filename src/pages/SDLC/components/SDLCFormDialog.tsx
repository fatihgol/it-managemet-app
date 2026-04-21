import { useState, useEffect } from 'react';
import { Grid, TextField, MenuItem } from '@mui/material';
import FormDialog from '../../../components/common/FormDialog';
import { useSDLC } from '../../../hooks/useSDLC';
import { useProjects } from '../../../hooks/useProjects';
import {
  SDLC_PHASES, SDLC_PHASE_LABELS, SDLC_ITEM_TYPES, SDLC_ITEM_TYPE_LABELS,
  SDLC_STATUSES,
} from '../../../utils/constants';
import type { SDLCItem, SDLCItemType } from '../../../types/sdlc.types';

interface Props {
  open: boolean;
  onClose: () => void;
  initialData?: Partial<SDLCItem>;
  prefillProjectId?: string;
  prefillProjectName?: string;
}

function emptyForm(): Omit<SDLCItem, 'id' | 'itemNo' | 'createdAt' | 'updatedAt'> {
  return {
    projectId: '', projectName: '', inventoryId: '', inventoryName: '',
    phase: 'Requirements', type: 'FunctionalReq',
    title: '', description: '', status: 'Taslak', priority: 'Orta', version: '1.0',
    author: '', reviewer: '', approver: '',
    reviewNote: '', approvalDate: '', rejectionReason: '',
    relatedItemIds: [], tags: [],
    testSteps: '', expectedResult: '', actualResult: '', testResult: '',
    severity: '', reproducible: false, environment: '',
    incidentId: '', incidentNo: '', changeId: '', changeNo: '',
    attachments: [],
  };
}

export default function SDLCFormDialog({ open, onClose, initialData, prefillProjectId, prefillProjectName }: Props) {
  const { addItem, updateItem } = useSDLC();
  const { projects } = useProjects();
  const isEdit = !!initialData?.id;

  const [form, setForm] = useState(emptyForm);

  useEffect(() => {
    if (open) {
      if (initialData) {
        const { id, itemNo, createdAt, updatedAt, ...rest } = initialData as SDLCItem;
        void id; void itemNo; void createdAt; void updatedAt;
        setForm({ ...emptyForm(), ...rest });
      } else {
        const base = emptyForm();
        if (prefillProjectId) {
          base.projectId = prefillProjectId;
          base.projectName = prefillProjectName ?? '';
        }
        setForm(base);
      }
    }
  }, [open, initialData, prefillProjectId, prefillProjectName]);

  const set = (field: string, value: unknown) =>
    setForm(prev => ({ ...prev, [field]: value }));

  const handleProjectChange = (projectId: string) => {
    const proj = projects.find(p => p.id === projectId);
    set('projectId', projectId);
    set('projectName', proj?.name ?? '');
  };

  const handleSubmit = () => {
    if (isEdit && initialData?.id) {
      updateItem(initialData.id, form);
    } else {
      addItem(form);
    }
    onClose();
  };

  const isBugReport = form.type === 'BugReport';
  const isTestItem = form.type === 'TestCase' || form.type === 'TestReport';

  return (
    <FormDialog
      open={open}
      title={isEdit ? 'SDLC Kaydı Düzenle' : 'Yeni SDLC Kaydı'}
      onClose={onClose}
      onSubmit={handleSubmit}
      maxWidth="md"
    >
      <Grid container spacing={2}>
        <Grid size={{ xs: 12, md: 6 }}>
          <TextField select fullWidth label="Faz *" value={form.phase}
            onChange={e => set('phase', e.target.value)}>
            {SDLC_PHASES.map(p => (
              <MenuItem key={p} value={p}>{SDLC_PHASE_LABELS[p]}</MenuItem>
            ))}
          </TextField>
        </Grid>
        <Grid size={{ xs: 12, md: 6 }}>
          <TextField select fullWidth label="Tip *" value={form.type}
            onChange={e => set('type', e.target.value as SDLCItemType)}>
            {SDLC_ITEM_TYPES.map(t => (
              <MenuItem key={t} value={t}>{SDLC_ITEM_TYPE_LABELS[t]}</MenuItem>
            ))}
          </TextField>
        </Grid>

        <Grid size={{ xs: 12 }}>
          <TextField fullWidth label="Başlık *" value={form.title}
            onChange={e => set('title', e.target.value)} />
        </Grid>
        <Grid size={{ xs: 12 }}>
          <TextField fullWidth multiline rows={3} label="Açıklama" value={form.description}
            onChange={e => set('description', e.target.value)} />
        </Grid>

        <Grid size={{ xs: 12, md: 6 }}>
          <TextField select fullWidth label="Proje" value={form.projectId}
            onChange={e => handleProjectChange(e.target.value)}>
            <MenuItem value="">— Seçiniz —</MenuItem>
            {projects.map(p => (
              <MenuItem key={p.id} value={p.id}>{p.projectNo} — {p.name}</MenuItem>
            ))}
          </TextField>
        </Grid>
        <Grid size={{ xs: 12, md: 6 }}>
          <TextField select fullWidth label="Durum" value={form.status}
            onChange={e => set('status', e.target.value)}>
            {SDLC_STATUSES.map(s => <MenuItem key={s} value={s}>{s}</MenuItem>)}
          </TextField>
        </Grid>

        <Grid size={{ xs: 12, md: 4 }}>
          <TextField fullWidth label="Yazar" value={form.author}
            onChange={e => set('author', e.target.value)} />
        </Grid>
        <Grid size={{ xs: 12, md: 4 }}>
          <TextField fullWidth label="İnceleyici" value={form.reviewer}
            onChange={e => set('reviewer', e.target.value)} />
        </Grid>
        <Grid size={{ xs: 12, md: 4 }}>
          <TextField fullWidth label="Onaylayan" value={form.approver}
            onChange={e => set('approver', e.target.value)} />
        </Grid>

        <Grid size={{ xs: 12, md: 6 }}>
          <TextField fullWidth label="Versiyon" value={form.version}
            onChange={e => set('version', e.target.value)} />
        </Grid>
        <Grid size={{ xs: 12, md: 6 }}>
          <TextField select fullWidth label="Öncelik" value={form.priority}
            onChange={e => set('priority', e.target.value)}>
            {['Düşük', 'Orta', 'Yüksek', 'Kritik'].map(p => (
              <MenuItem key={p} value={p}>{p}</MenuItem>
            ))}
          </TextField>
        </Grid>

        {/* Test fields */}
        {isTestItem && (
          <>
            <Grid size={{ xs: 12 }}>
              <TextField fullWidth multiline rows={2} label="Test Adımları" value={form.testSteps}
                onChange={e => set('testSteps', e.target.value)} />
            </Grid>
            <Grid size={{ xs: 12, md: 6 }}>
              <TextField fullWidth multiline rows={2} label="Beklenen Sonuç" value={form.expectedResult}
                onChange={e => set('expectedResult', e.target.value)} />
            </Grid>
            <Grid size={{ xs: 12, md: 6 }}>
              <TextField fullWidth multiline rows={2} label="Gerçekleşen Sonuç" value={form.actualResult}
                onChange={e => set('actualResult', e.target.value)} />
            </Grid>
            <Grid size={{ xs: 12, md: 6 }}>
              <TextField select fullWidth label="Test Sonucu" value={form.testResult}
                onChange={e => set('testResult', e.target.value)}>
                <MenuItem value="">— Belirtilmemiş —</MenuItem>
                {['Geçti', 'Başarısız', 'Engellendi'].map(r => (
                  <MenuItem key={r} value={r}>{r}</MenuItem>
                ))}
              </TextField>
            </Grid>
          </>
        )}

        {/* Bug report fields */}
        {isBugReport && (
          <>
            <Grid size={{ xs: 12, md: 6 }}>
              <TextField select fullWidth label="Önem Derecesi" value={form.severity}
                onChange={e => set('severity', e.target.value)}>
                <MenuItem value="">— Belirtilmemiş —</MenuItem>
                {['Minör', 'Orta', 'Majör', 'Kritik'].map(s => (
                  <MenuItem key={s} value={s}>{s}</MenuItem>
                ))}
              </TextField>
            </Grid>
            <Grid size={{ xs: 12, md: 6 }}>
              <TextField fullWidth label="Ortam" value={form.environment}
                onChange={e => set('environment', e.target.value)} />
            </Grid>
            <Grid size={{ xs: 12 }}>
              <TextField fullWidth multiline rows={2} label="Yeniden Üretim Adımları" value={form.testSteps}
                onChange={e => set('testSteps', e.target.value)} />
            </Grid>
          </>
        )}

        <Grid size={{ xs: 12 }}>
          <TextField fullWidth multiline rows={2} label="İnceleme Notu" value={form.reviewNote}
            onChange={e => set('reviewNote', e.target.value)} />
        </Grid>
      </Grid>
    </FormDialog>
  );
}
