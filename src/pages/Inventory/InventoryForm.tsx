import { useState, useEffect } from 'react';
import {
  Grid, TextField, MenuItem, Tabs, Tab, Box, Typography,
  Autocomplete, Divider, FormControlLabel, Checkbox, Chip,
} from '@mui/material';
import type { InventoryItem, Environment } from '../../types/inventory.types';
import type { Supplier } from '../../types/supplier.types';
import {
  DEPLOYMENT_TYPES, LICENSE_STATUSES, USAGE_STATUSES, INVENTORY_TYPES, IT_DEPARTMENTS,
} from '../../utils/constants';
import { v4 as uuidv4 } from 'uuid';
import FormDialog from '../../components/common/FormDialog';
import DiagramsManager from './components/DiagramsManager';
import IntegrationsEditor from './components/IntegrationsEditor';
import EnvironmentsEditor from './components/EnvironmentsEditor';
import LicensesEditor from './components/LicensesEditor';
import ContractsEditor from './components/ContractsEditor';

function makeDefaultEnvironments(): Environment[] {
  const gw = { hasGateway: false, gatewayType: '' as const, gatewayHost: '', description: '' };
  const base = { serverHosts: '', webUrl: '', port: '', notes: '', infrastructureType: '' as const, isInternetFacing: false, hasSsl: false, sslCertLocation: '', databases: [] };
  return [
    { id: uuidv4(), name: 'Production',  ...base, gateway: { ...gw } },
    { id: uuidv4(), name: 'Pre-Prod',    ...base, gateway: { ...gw } },
    { id: uuidv4(), name: 'Test',        ...base, gateway: { ...gw } },
    { id: uuidv4(), name: 'Dev',         ...base, gateway: { ...gw } },
  ];
}

const EMPTY_FORM: Omit<InventoryItem, 'id' | 'createdAt' | 'updatedAt'> = {
  inventoryType: 'Application',
  parentId: '', parentName: '',
  name: '', description: '',
  deploymentType: 'On-Premise',
  licenseStatus: '', usageStatus: 'Aktif',
  itSystemOwner: '', itUnit: '', itDepartment: '',
  businessOwner: '', businessDepartment: '',
  environmentNotes: '',
  environments: makeDefaultEnvironments(),
  approvalConfig: {
    changeScenario: '',
    requiresCommitteeApproval: false,
    requiresITOwnerApproval: false,
    requiresBusinessOwnerApproval: false,
    notifyList: [],
  },
  integrations: [],
  diagrams: [],
  licenses: [],
  contracts: [],
  supplierId: '', supplierName: '', serviceDetail: '',
};

interface InventoryFormProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: Omit<InventoryItem, 'id' | 'createdAt' | 'updatedAt'>) => void;
  initialData?: InventoryItem | null;
  suppliers: Supplier[];
  allItems: InventoryItem[];
}

function TabPanel({ children, value, index }: { children?: React.ReactNode; index: number; value: number }) {
  return value === index ? <Box sx={{ py: 2 }}>{children}</Box> : null;
}

export default function InventoryForm({ open, onClose, onSubmit, initialData, suppliers, allItems }: InventoryFormProps) {
  const [tab, setTab] = useState(0);
  const [form, setForm] = useState(EMPTY_FORM);

  useEffect(() => {
    if (initialData) {
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const { id, createdAt, updatedAt, ...rest } = initialData;
      // Ensure environments exists (migration safety)
      if (!rest.environments || rest.environments.length === 0) {
        rest.environments = makeDefaultEnvironments();
      }
      setForm(rest);
    } else {
      setForm({ ...EMPTY_FORM, environments: makeDefaultEnvironments() });
    }
    setTab(0);
  }, [initialData, open]);

  const set = (field: string, value: unknown) => setForm(prev => ({ ...prev, [field]: value }));
  const setApproval = (field: string, value: unknown) =>
    setForm(prev => ({ ...prev, approvalConfig: { ...prev.approvalConfig, [field]: value } }));

  const handleSubmit = () => { onSubmit(form); onClose(); };

  const selectedSupplier = suppliers.find(s => s.id === form.supplierId) ?? null;
  const selectedParent = allItems.find(i => i.id === form.parentId && i.id !== initialData?.id) ?? null;
  const parentOptions = allItems.filter(i => i.id !== initialData?.id && !i.parentId);

  const [notifyInput, setNotifyInput] = useState('');
  const addNotify = () => {
    const v = notifyInput.trim();
    if (v && !form.approvalConfig.notifyList.includes(v)) {
      setApproval('notifyList', [...form.approvalConfig.notifyList, v]);
    }
    setNotifyInput('');
  };
  const removeNotify = (item: string) =>
    setApproval('notifyList', form.approvalConfig.notifyList.filter(x => x !== item));

  return (
    <FormDialog
      open={open}
      title={initialData ? 'Envanter Düzenle' : 'Yeni Envanter Kaydı'}
      onClose={onClose}
      onSubmit={handleSubmit}
      maxWidth="lg"
    >
      <Tabs value={tab} onChange={(_, v) => setTab(v)} sx={{ mb: 1, borderBottom: 1, borderColor: 'divider' }} variant="scrollable">
        <Tab label="Genel" />
        <Tab label="Sahiplik" />
        <Tab label="Ortamlar" />
        <Tab label="Değişiklik & Onay" />
        <Tab label="Entegrasyonlar" />
        <Tab label="Lisanslar" />
        <Tab label="Sözleşmeler" />
        <Tab label="Diyagramlar & Akışlar" />
      </Tabs>

      {/* Tab 0: Genel */}
      <TabPanel value={tab} index={0}>
        <Grid container spacing={2}>
          <Grid size={{ xs: 12, md: 8 }}>
            <TextField fullWidth label="Ad *" value={form.name}
              onChange={e => set('name', e.target.value)} />
          </Grid>
          <Grid size={{ xs: 12, md: 4 }}>
            <TextField select fullWidth label="Envanter Tipi" value={form.inventoryType}
              onChange={e => set('inventoryType', e.target.value)}>
              {INVENTORY_TYPES.map(t => <MenuItem key={t.value} value={t.value}>{t.label} ({t.value})</MenuItem>)}
            </TextField>
          </Grid>
          <Grid size={{ xs: 12 }}>
            <TextField fullWidth multiline rows={3} label="Açıklama" value={form.description}
              onChange={e => set('description', e.target.value)} />
          </Grid>
          <Grid size={{ xs: 12, md: 6 }}>
            <Autocomplete
              options={parentOptions} getOptionLabel={i => i.name} value={selectedParent}
              onChange={(_, v) => { set('parentId', v?.id ?? ''); set('parentName', v?.name ?? ''); }}
              renderInput={params => <TextField {...params} label="Ana Envanter (isteğe bağlı)" />}
            />
          </Grid>
          <Grid size={{ xs: 12, md: 6 }}>
            <Autocomplete
              options={suppliers} getOptionLabel={s => s.ad} value={selectedSupplier}
              onChange={(_, v) => { set('supplierId', v?.id ?? ''); set('supplierName', v?.ad ?? ''); }}
              renderInput={params => <TextField {...params} label="Hizmet Sağlayıcı" />}
            />
          </Grid>
          <Grid size={{ xs: 12, md: 4 }}>
            <TextField select fullWidth label="Konumlama" value={form.deploymentType}
              onChange={e => set('deploymentType', e.target.value)}>
              {DEPLOYMENT_TYPES.map(t => <MenuItem key={t} value={t}>{t}</MenuItem>)}
            </TextField>
          </Grid>
          <Grid size={{ xs: 12, md: 4 }}>
            <TextField select fullWidth label="Lisans Durumu" value={form.licenseStatus}
              onChange={e => set('licenseStatus', e.target.value)}>
              {LICENSE_STATUSES.map(l => <MenuItem key={l} value={l}>{l || '-'}</MenuItem>)}
            </TextField>
          </Grid>
          <Grid size={{ xs: 12, md: 4 }}>
            <TextField select fullWidth label="Kullanım Durumu" value={form.usageStatus}
              onChange={e => set('usageStatus', e.target.value)}>
              {USAGE_STATUSES.map(u => <MenuItem key={u} value={u}>{u}</MenuItem>)}
            </TextField>
          </Grid>
          <Grid size={{ xs: 12 }}>
            <TextField fullWidth label="Hizmet Detayı" value={form.serviceDetail}
              onChange={e => set('serviceDetail', e.target.value)} />
          </Grid>
        </Grid>
      </TabPanel>

      {/* Tab 1: Sahiplik */}
      <TabPanel value={tab} index={1}>
        <Grid container spacing={2}>
          <Grid size={{ xs: 12, md: 6 }}>
            <TextField fullWidth label="IT Sistem Sahibi" value={form.itSystemOwner}
              onChange={e => set('itSystemOwner', e.target.value)} />
          </Grid>
          <Grid size={{ xs: 12, md: 6 }}>
            <TextField fullWidth label="IT Birimi" value={form.itUnit}
              onChange={e => set('itUnit', e.target.value)} />
          </Grid>
          <Grid size={{ xs: 12, md: 6 }}>
            <TextField select fullWidth label="IT Departmanı" value={form.itDepartment}
              onChange={e => set('itDepartment', e.target.value)}>
              <MenuItem value=""><em>Seçiniz</em></MenuItem>
              {IT_DEPARTMENTS.map(d => <MenuItem key={d} value={d}>{d}</MenuItem>)}
            </TextField>
          </Grid>
          <Grid size={{ xs: 12, md: 6 }}>
            <TextField fullWidth label="İş Birimi Sahibi" value={form.businessOwner}
              onChange={e => set('businessOwner', e.target.value)} />
          </Grid>
          <Grid size={{ xs: 12, md: 6 }}>
            <TextField fullWidth label="İş Birimi Departmanı" value={form.businessDepartment}
              onChange={e => set('businessDepartment', e.target.value)} />
          </Grid>
        </Grid>
      </TabPanel>

      {/* Tab 2: Ortamlar */}
      <TabPanel value={tab} index={2}>
        <TextField fullWidth multiline rows={2} size="small" label="Ortam Notları"
          value={form.environmentNotes}
          onChange={e => set('environmentNotes', e.target.value)} sx={{ mb: 2 }} />
        <EnvironmentsEditor
          value={form.environments}
          onChange={envs => set('environments', envs)}
        />
      </TabPanel>

      {/* Tab 3: Değişiklik & Onay */}
      <TabPanel value={tab} index={3}>
        <Grid container spacing={2}>
          <Grid size={{ xs: 12 }}>
            <TextField fullWidth multiline rows={3} label="Değişiklik Senaryosu"
              value={form.approvalConfig.changeScenario}
              onChange={e => setApproval('changeScenario', e.target.value)} />
          </Grid>
          <Grid size={{ xs: 12 }}>
            <Typography variant="subtitle2" fontWeight={700} sx={{ mb: 1 }}>Onay Gereksinimleri</Typography>
            <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
              <FormControlLabel
                control={<Checkbox checked={form.approvalConfig.requiresCommitteeApproval}
                  onChange={e => setApproval('requiresCommitteeApproval', e.target.checked)} />}
                label="Değişiklik Komitesi Onayı"
              />
              <FormControlLabel
                control={<Checkbox checked={form.approvalConfig.requiresITOwnerApproval}
                  onChange={e => setApproval('requiresITOwnerApproval', e.target.checked)} />}
                label="IT Sistem Sahibi Onayı"
              />
              <FormControlLabel
                control={<Checkbox checked={form.approvalConfig.requiresBusinessOwnerApproval}
                  onChange={e => setApproval('requiresBusinessOwnerApproval', e.target.checked)} />}
                label="İş Birimi Sahibi Onayı"
              />
            </Box>
          </Grid>
          <Grid size={{ xs: 12 }}>
            <Typography variant="subtitle2" fontWeight={700} sx={{ mb: 1 }}>Bildirim Listesi</Typography>
            <Box sx={{ display: 'flex', gap: 1, mb: 1, flexWrap: 'wrap' }}>
              {form.approvalConfig.notifyList.map(n => (
                <Chip key={n} label={n} size="small" onDelete={() => removeNotify(n)} />
              ))}
            </Box>
            <Box sx={{ display: 'flex', gap: 1 }}>
              <TextField
                size="small" label="E-posta / Kişi ekle" value={notifyInput}
                onChange={e => setNotifyInput(e.target.value)}
                onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addNotify(); } }}
                sx={{ flex: 1, maxWidth: 300 }}
              />
              <button type="button" onClick={addNotify}
                style={{ padding: '6px 16px', cursor: 'pointer', background: '#1A3A6B', color: '#fff', border: 'none', borderRadius: 4 }}>
                Ekle
              </button>
            </Box>
          </Grid>
          <Grid size={{ xs: 12 }}>
            <Divider sx={{ my: 1 }} />
          </Grid>
        </Grid>
      </TabPanel>

      {/* Tab 4: Entegrasyonlar */}
      <TabPanel value={tab} index={4}>
        <IntegrationsEditor
          value={form.integrations}
          onChange={items => set('integrations', items)}
          allInventoryItems={allItems}
          currentItemId={initialData?.id}
          environments={form.environments}
        />
      </TabPanel>

      {/* Tab 5: Lisanslar */}
      <TabPanel value={tab} index={5}>
        <LicensesEditor
          value={form.licenses ?? []}
          onChange={items => set('licenses', items)}
        />
      </TabPanel>

      {/* Tab 6: Sözleşmeler */}
      <TabPanel value={tab} index={6}>
        <ContractsEditor
          value={form.contracts ?? []}
          onChange={items => set('contracts', items)}
        />
      </TabPanel>

      {/* Tab 7: Diyagramlar & Akışlar */}
      <TabPanel value={tab} index={7}>
        <DiagramsManager
          value={form.diagrams}
          onChange={items => set('diagrams', items)}
        />
      </TabPanel>
    </FormDialog>
  );
}
