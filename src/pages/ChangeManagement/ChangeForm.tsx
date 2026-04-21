import { useState, useEffect } from 'react';
import {
  Grid,
  TextField,
  MenuItem,
  Autocomplete,
  Chip,
  Typography,
  Alert,
} from '@mui/material';
import type { ChangeRequest } from '../../types/changeRequest.types';
import type { ChangeCategory } from '../../types/common.types';
import type { InventoryItem } from '../../types/inventory.types';
import { CHANGE_TYPES, PRIORITIES, CHANGE_CATEGORIES, CHANGE_CATEGORY_LABELS } from '../../utils/constants';
import FormDialog from '../../components/common/FormDialog';
import { useReleases } from '../../hooks/useReleases';
import { useFindings } from '../../hooks/useFindings';

const EMPTY_FORM: Omit<ChangeRequest, 'id' | 'changeNo' | 'olusturmaTarihi' | 'guncellenmeTarihi'> = {
  baslik: '',
  aciklama: '',
  degisiklikTipi: 'Normal',
  degisiklikKategorisi: undefined,
  oncelik: 'Orta',
  durum: 'Taslak',
  etkilenenSistemler: [],
  etkilenenSistemlerAd: [],
  talepEden: '',
  talepEdenDepartman: '',
  itSorumlusu: '',
  onayZinciri: [],
  talepTarihi: new Date().toISOString().slice(0, 10),
  planlanenBaslangic: '',
  planlanenBitis: '',
  geriAlmaPlan: '',
  testNot: '',
  sonuc: '',
  sourceReleaseId: '',
  sourceReleaseNo: '',
  sourceFindingId: '',
  sourceFindingNo: '',
};

interface ChangeFormProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: Omit<ChangeRequest, 'id' | 'changeNo' | 'olusturmaTarihi' | 'guncellenmeTarihi'>) => void;
  initialData?: ChangeRequest | null;
  inventoryItems: InventoryItem[];
}

export default function ChangeForm({ open, onClose, onSubmit, initialData, inventoryItems }: ChangeFormProps) {
  const [form, setForm] = useState(EMPTY_FORM);
  const { allReleases } = useReleases();
  const { allFindings } = useFindings();

  useEffect(() => {
    if (initialData) {
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const { id, changeNo, olusturmaTarihi, guncellenmeTarihi, ...rest } = initialData;
      setForm(rest);
    } else {
      setForm(EMPTY_FORM);
    }
  }, [initialData, open]);

  const set = (field: string, value: unknown) => setForm((prev) => ({ ...prev, [field]: value }));

  const handleSubmit = () => {
    onSubmit(form);
    onClose();
  };

  const selectedItems = inventoryItems.filter((i) => form.etkilenenSistemler.includes(i.id));

  return (
    <FormDialog
      open={open}
      title={initialData ? 'Değişiklik Talebi Düzenle' : 'Yeni Değişiklik Talebi'}
      onClose={onClose}
      onSubmit={handleSubmit}
      maxWidth="lg"
    >
      <Grid container spacing={2}>
        <Grid size={{ xs: 12 }}>
          <TextField fullWidth label="Başlık *" value={form.baslik}
            onChange={(e) => set('baslik', e.target.value)} />
        </Grid>
        <Grid size={{ xs: 12 }}>
          <TextField fullWidth multiline rows={3} label="Açıklama *" value={form.aciklama}
            onChange={(e) => set('aciklama', e.target.value)} />
        </Grid>
        <Grid size={{ xs: 12, md: 4 }}>
          <TextField select fullWidth label="Değişiklik Modeli" value={form.degisiklikTipi}
            onChange={(e) => set('degisiklikTipi', e.target.value)}>
            {CHANGE_TYPES.map((t) => <MenuItem key={t} value={t}>{t}</MenuItem>)}
          </TextField>
        </Grid>
        <Grid size={{ xs: 12, md: 4 }}>
          <TextField select fullWidth label="Değişiklik Kategorisi" value={form.degisiklikKategorisi ?? ''}
            onChange={(e) => set('degisiklikKategorisi', e.target.value as ChangeCategory || undefined)}>
            <MenuItem value="">— Seçiniz —</MenuItem>
            {CHANGE_CATEGORIES.map((c) => <MenuItem key={c} value={c}>{CHANGE_CATEGORY_LABELS[c]}</MenuItem>)}
          </TextField>
        </Grid>
        <Grid size={{ xs: 12, md: 4 }}>
          <TextField select fullWidth label="Öncelik" value={form.oncelik}
            onChange={(e) => set('oncelik', e.target.value)}>
            {PRIORITIES.map((p) => <MenuItem key={p} value={p}>{p}</MenuItem>)}
          </TextField>
        </Grid>
        <Grid size={{ xs: 12, md: 4 }}>
          <TextField fullWidth label="Talep Tarihi" type="date" value={form.talepTarihi?.slice(0, 10) ?? ''}
            onChange={(e) => set('talepTarihi', e.target.value)}
            InputLabelProps={{ shrink: true }} />
        </Grid>
        <Grid size={{ xs: 12 }}>
          <Autocomplete
            multiple
            options={inventoryItems}
            getOptionLabel={(i) => i.name}
            value={selectedItems}
            onChange={(_, newVal) => {
              set('etkilenenSistemler', newVal.map((i) => i.id));
              set('etkilenenSistemlerAd', newVal.map((i) => i.name));
            }}
            renderTags={(val, getTagProps) =>
              val.map((option, idx) => (
                <Chip {...getTagProps({ index: idx })} key={option.id} label={option.name} size="small" />
              ))
            }
            renderInput={(params) => <TextField {...params} label="Etkilenen Sistemler" />}
          />
        </Grid>
        <Grid size={{ xs: 12, md: 4 }}>
          <TextField fullWidth label="Talep Eden" value={form.talepEden}
            onChange={(e) => set('talepEden', e.target.value)} />
        </Grid>
        <Grid size={{ xs: 12, md: 4 }}>
          <TextField fullWidth label="Talep Eden Departman" value={form.talepEdenDepartman}
            onChange={(e) => set('talepEdenDepartman', e.target.value)} />
        </Grid>
        <Grid size={{ xs: 12, md: 4 }}>
          <TextField fullWidth label="IT Sorumlusu" value={form.itSorumlusu}
            onChange={(e) => set('itSorumlusu', e.target.value)} />
        </Grid>
        <Grid size={{ xs: 12, md: 6 }}>
          <TextField fullWidth label="Planlanan Başlangıç" type="datetime-local"
            value={form.planlanenBaslangic?.slice(0, 16) ?? ''}
            onChange={(e) => set('planlanenBaslangic', e.target.value)}
            InputLabelProps={{ shrink: true }} />
        </Grid>
        <Grid size={{ xs: 12, md: 6 }}>
          <TextField fullWidth label="Planlanan Bitiş" type="datetime-local"
            value={form.planlanenBitis?.slice(0, 16) ?? ''}
            onChange={(e) => set('planlanenBitis', e.target.value)}
            InputLabelProps={{ shrink: true }} />
        </Grid>
        <Grid size={{ xs: 12 }}>
          <TextField fullWidth multiline rows={2} label="Geri Alma Planı" value={form.geriAlmaPlan ?? ''}
            onChange={(e) => set('geriAlmaPlan', e.target.value)} />
        </Grid>

        {/* Kaynak bağlantılar */}
        <Grid size={{ xs: 12 }}>
          <Typography variant="subtitle2" color="text.secondary" sx={{ mt: 1, mb: 0.5 }}>
            Kaynak Bağlantılar (opsiyonel)
          </Typography>
        </Grid>
        {form.degisiklikKategorisi === 'YazılımİçGeliştirme' && (
          <>
            <Grid size={{ xs: 12 }}>
              <Alert severity="info" sx={{ mb: 1 }}>
                İç geliştirme kategorisinde Sürüm bağlantısı önerilir (ITIL Release Management).
              </Alert>
            </Grid>
            <Grid size={{ xs: 12, md: 6 }}>
              <TextField select fullWidth label="Bağlı Sürüm (SRM)" value={form.sourceReleaseId ?? ''}
                onChange={(e) => {
                  const rel = allReleases.find(r => r.id === e.target.value);
                  set('sourceReleaseId', e.target.value);
                  set('sourceReleaseNo', rel?.releaseNo ?? '');
                }}>
                <MenuItem value="">— Seçiniz —</MenuItem>
                {allReleases.map(r => (
                  <MenuItem key={r.id} value={r.id}>{r.releaseNo} — {r.title} v{r.version}</MenuItem>
                ))}
              </TextField>
            </Grid>
          </>
        )}
        <Grid size={{ xs: 12, md: 6 }}>
          <TextField select fullWidth label="Bağlı Bulgu (FND)" value={form.sourceFindingId ?? ''}
            onChange={(e) => {
              const fnd = allFindings.find(f => f.id === e.target.value);
              set('sourceFindingId', e.target.value);
              set('sourceFindingNo', fnd?.findingNo ?? '');
            }}>
            <MenuItem value="">— Seçiniz —</MenuItem>
            {allFindings.map(f => (
              <MenuItem key={f.id} value={f.id}>{f.findingNo} — {f.title}</MenuItem>
            ))}
          </TextField>
        </Grid>
      </Grid>
    </FormDialog>
  );
}
