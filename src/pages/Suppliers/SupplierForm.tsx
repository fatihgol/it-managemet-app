import { useState, useEffect } from 'react';
import {
  Grid,
  TextField,
  Autocomplete,
  Switch,
  FormControlLabel,
} from '@mui/material';
import type { Supplier } from '../../types/supplier.types';
import { SERVICE_TYPES } from '../../utils/constants';
import FormDialog from '../../components/common/FormDialog';

const EMPTY_FORM: Omit<Supplier, 'id' | 'olusturmaTarihi' | 'guncellenmeTarihi'> = {
  ad: '',
  kisaAd: '',
  aciklama: '',
  iletisimKisi: '',
  email: '',
  telefon: '',
  website: '',
  hizmetTuru: [],
  aktif: true,
};

interface SupplierFormProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: Omit<Supplier, 'id' | 'olusturmaTarihi' | 'guncellenmeTarihi'>) => void;
  initialData?: Supplier | null;
}

export default function SupplierForm({ open, onClose, onSubmit, initialData }: SupplierFormProps) {
  const [form, setForm] = useState(EMPTY_FORM);

  useEffect(() => {
    if (initialData) {
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const { id, olusturmaTarihi, guncellenmeTarihi, ...rest } = initialData;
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

  return (
    <FormDialog
      open={open}
      title={initialData ? 'Tedarikçi Düzenle' : 'Yeni Tedarikçi'}
      onClose={onClose}
      onSubmit={handleSubmit}
      maxWidth="md"
    >
      <Grid container spacing={2}>
        <Grid size={{ xs: 12, md: 6 }}>
          <TextField fullWidth label="Tedarikçi Adı *" value={form.ad}
            onChange={(e) => set('ad', e.target.value)} />
        </Grid>
        <Grid size={{ xs: 12, md: 6 }}>
          <TextField fullWidth label="Kısa Ad" value={form.kisaAd ?? ''}
            onChange={(e) => set('kisaAd', e.target.value)} />
        </Grid>
        <Grid size={{ xs: 12 }}>
          <TextField fullWidth multiline rows={2} label="Açıklama" value={form.aciklama ?? ''}
            onChange={(e) => set('aciklama', e.target.value)} />
        </Grid>
        <Grid size={{ xs: 12, md: 6 }}>
          <TextField fullWidth label="İletişim Kişisi" value={form.iletisimKisi ?? ''}
            onChange={(e) => set('iletisimKisi', e.target.value)} />
        </Grid>
        <Grid size={{ xs: 12, md: 6 }}>
          <TextField fullWidth label="E-posta" value={form.email ?? ''}
            onChange={(e) => set('email', e.target.value)} />
        </Grid>
        <Grid size={{ xs: 12, md: 6 }}>
          <TextField fullWidth label="Telefon" value={form.telefon ?? ''}
            onChange={(e) => set('telefon', e.target.value)} />
        </Grid>
        <Grid size={{ xs: 12, md: 6 }}>
          <TextField fullWidth label="Website" value={form.website ?? ''}
            onChange={(e) => set('website', e.target.value)} />
        </Grid>
        <Grid size={{ xs: 12 }}>
          <Autocomplete
            multiple
            options={SERVICE_TYPES}
            value={form.hizmetTuru}
            onChange={(_, newVal) => set('hizmetTuru', newVal)}
            renderInput={(params) => <TextField {...params} label="Hizmet Türleri" />}
          />
        </Grid>
        <Grid size={{ xs: 12 }}>
          <FormControlLabel
            control={<Switch checked={form.aktif} onChange={(e) => set('aktif', e.target.checked)} />}
            label="Aktif Tedarikçi"
          />
        </Grid>
      </Grid>
    </FormDialog>
  );
}
