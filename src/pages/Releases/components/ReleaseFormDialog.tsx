import { useState, useEffect } from 'react';
import { Grid, TextField, MenuItem, Typography, Autocomplete, Chip } from '@mui/material';
import FormDialog from '../../../components/common/FormDialog';
import { useReleases } from '../../../hooks/useReleases';
import { useInventory } from '../../../hooks/useInventory';
import { useSDLC } from '../../../hooks/useSDLC';
import type { InventoryItem } from '../../../types/inventory.types';
import type { SDLCItem } from '../../../types/sdlc.types';
import type { Release, ReleaseType, ReleaseStatus } from '../../../types/release.types';
import { RELEASE_TYPES, RELEASE_STATUSES, RELEASE_TYPE_LABELS } from '../../../utils/constants';

function emptyForm(): Omit<Release, 'id' | 'releaseNo' | 'createdAt' | 'updatedAt'> {
  return {
    title: '', description: '', version: '',
    type: 'Minor', status: 'Planlama',
    inventoryId: '', inventoryName: '',
    releaseManager: '', releaseOwner: '',
    plannedDate: '', actualDate: '', testStartDate: '', uatStartDate: '',
    sdlcItemIds: [], sdlcItemNos: [],
    projectId: '', projectNo: '', sprintId: '', sprintName: '',
    changeId: '', changeNo: '',
    sourceIncidentIds: [], sourceIncidentNos: [],
    sourceFindingIds: [], sourceFindingNos: [],
    rollbackPlan: '', releaseNotes: '', testSummary: '', uatSummary: '',
    activityLog: [],
  };
}

interface Props {
  open: boolean;
  onClose: () => void;
  initialData?: Release | null;
  prefillSdlcIds?: string[];
}

export default function ReleaseFormDialog({ open, onClose, initialData, prefillSdlcIds }: Props) {
  const { addRelease, updateRelease } = useReleases();
  const { allItems: inventoryItems } = useInventory();
  const { items: sdlcItems } = useSDLC();
  const isEdit = !!initialData?.id;
  const [form, setForm] = useState(emptyForm());

  useEffect(() => {
    if (open) {
      if (initialData) {
        const { id, releaseNo, createdAt, updatedAt, ...rest } = initialData;
        void id; void releaseNo; void createdAt; void updatedAt;
        setForm({ ...emptyForm(), ...rest });
      } else {
        const base = emptyForm();
        if (prefillSdlcIds && prefillSdlcIds.length > 0) {
          const selectedItems = (sdlcItems as SDLCItem[]).filter(i => prefillSdlcIds.includes(i.id));
          base.sdlcItemIds = selectedItems.map(i => i.id);
          base.sdlcItemNos = selectedItems.map(i => i.itemNo);
        }
        setForm(base);
      }
    }
  }, [open, initialData, prefillSdlcIds, sdlcItems]);

  const set = (field: string, value: unknown) => setForm(prev => ({ ...prev, [field]: value }));

  const handleInventoryChange = (invId: string) => {
    const inv = (inventoryItems as InventoryItem[]).find(i => i.id === invId);
    set('inventoryId', invId);
    set('inventoryName', inv?.name ?? '');
  };

  const handleSdlcChange = (selected: SDLCItem[]) => {
    set('sdlcItemIds', selected.map(i => i.id));
    set('sdlcItemNos', selected.map(i => i.itemNo));
  };

  const handleSubmit = () => {
    if (isEdit && initialData) updateRelease(initialData.id, form);
    else addRelease(form);
    onClose();
  };

  const selectedSdlc = (sdlcItems as SDLCItem[]).filter(i => form.sdlcItemIds.includes(i.id));

  return (
    <FormDialog
      open={open}
      title={isEdit ? 'Sürüm Düzenle' : 'Yeni Sürüm'}
      onClose={onClose}
      onSubmit={handleSubmit}
      maxWidth="md"
    >
      <Grid container spacing={2}>
        <Grid size={{ xs: 12, md: 6 }}>
          <TextField fullWidth label="Sürüm Başlığı *" value={form.title}
            onChange={e => set('title', e.target.value)} />
        </Grid>
        <Grid size={{ xs: 12, md: 3 }}>
          <TextField fullWidth label="Versiyon *" value={form.version}
            onChange={e => set('version', e.target.value)}
            placeholder="2.1.0" />
        </Grid>
        <Grid size={{ xs: 12, md: 3 }}>
          <TextField select fullWidth label="Tip" value={form.type}
            onChange={e => set('type', e.target.value as ReleaseType)}>
            {RELEASE_TYPES.map(t => <MenuItem key={t} value={t}>{RELEASE_TYPE_LABELS[t]}</MenuItem>)}
          </TextField>
        </Grid>
        <Grid size={{ xs: 12, md: 6 }}>
          <TextField select fullWidth label="Durum" value={form.status}
            onChange={e => set('status', e.target.value as ReleaseStatus)}>
            {RELEASE_STATUSES.map(s => <MenuItem key={s} value={s}>{s}</MenuItem>)}
          </TextField>
        </Grid>
        <Grid size={{ xs: 12, md: 6 }}>
          <TextField select fullWidth label="Sistem / Ürün" value={form.inventoryId}
            onChange={e => handleInventoryChange(e.target.value)}>
            <MenuItem value="">— Seçiniz —</MenuItem>
            {(inventoryItems as InventoryItem[]).map(i => (
              <MenuItem key={i.id} value={i.id}>{i.name}</MenuItem>
            ))}
          </TextField>
        </Grid>
        <Grid size={{ xs: 12 }}>
          <TextField fullWidth multiline rows={2} label="Açıklama" value={form.description}
            onChange={e => set('description', e.target.value)} />
        </Grid>

        <Grid size={{ xs: 12 }}>
          <Typography variant="subtitle2" color="text.secondary" sx={{ mt: 1, mb: 0.5 }}>
            Sorumlu
          </Typography>
        </Grid>
        <Grid size={{ xs: 12, md: 6 }}>
          <TextField fullWidth label="Sürüm Yöneticisi" value={form.releaseManager}
            onChange={e => set('releaseManager', e.target.value)} />
        </Grid>
        <Grid size={{ xs: 12, md: 6 }}>
          <TextField fullWidth label="Sürüm Sahibi" value={form.releaseOwner}
            onChange={e => set('releaseOwner', e.target.value)} />
        </Grid>

        <Grid size={{ xs: 12 }}>
          <Typography variant="subtitle2" color="text.secondary" sx={{ mt: 1, mb: 0.5 }}>
            Tarihler
          </Typography>
        </Grid>
        <Grid size={{ xs: 12, md: 3 }}>
          <TextField fullWidth type="date" label="Test Başlangıcı"
            value={form.testStartDate?.substring(0, 10) ?? ''}
            onChange={e => set('testStartDate', e.target.value)}
            InputLabelProps={{ shrink: true }} />
        </Grid>
        <Grid size={{ xs: 12, md: 3 }}>
          <TextField fullWidth type="date" label="UAT Başlangıcı"
            value={form.uatStartDate?.substring(0, 10) ?? ''}
            onChange={e => set('uatStartDate', e.target.value)}
            InputLabelProps={{ shrink: true }} />
        </Grid>
        <Grid size={{ xs: 12, md: 3 }}>
          <TextField fullWidth type="date" label="Planlanan Canlı Tarih"
            value={form.plannedDate?.substring(0, 10) ?? ''}
            onChange={e => set('plannedDate', e.target.value)}
            InputLabelProps={{ shrink: true }} />
        </Grid>
        <Grid size={{ xs: 12, md: 3 }}>
          <TextField fullWidth type="date" label="Gerçekleşen Canlı Tarih"
            value={form.actualDate?.substring(0, 10) ?? ''}
            onChange={e => set('actualDate', e.target.value)}
            InputLabelProps={{ shrink: true }} />
        </Grid>

        <Grid size={{ xs: 12 }}>
          <Typography variant="subtitle2" color="text.secondary" sx={{ mt: 1, mb: 0.5 }}>
            SDLC Kalemleri
          </Typography>
        </Grid>
        <Grid size={{ xs: 12 }}>
          <Autocomplete
            multiple
            options={sdlcItems as SDLCItem[]}
            getOptionLabel={i => `${i.itemNo} — ${i.title}`}
            value={selectedSdlc}
            onChange={(_, val) => handleSdlcChange(val)}
            renderTags={(val, getTagProps) =>
              val.map((option, idx) => (
                <Chip {...getTagProps({ index: idx })} key={option.id} label={option.itemNo} size="small" />
              ))
            }
            renderInput={params => <TextField {...params} label="SDLC Kalemleri" />}
          />
        </Grid>

        <Grid size={{ xs: 12 }}>
          <TextField fullWidth multiline rows={2} label="Sürüm Notları" value={form.releaseNotes}
            onChange={e => set('releaseNotes', e.target.value)} />
        </Grid>
        <Grid size={{ xs: 12 }}>
          <TextField fullWidth multiline rows={2} label="Geri Alma Planı" value={form.rollbackPlan}
            onChange={e => set('rollbackPlan', e.target.value)} />
        </Grid>
      </Grid>
    </FormDialog>
  );
}
