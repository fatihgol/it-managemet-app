import { useState, useEffect } from 'react';
import { Grid, TextField, MenuItem, Typography, Box, Chip } from '@mui/material';
import FormDialog from '../../../components/common/FormDialog';
import { useFindings } from '../../../hooks/useFindings';
import { useInventory } from '../../../hooks/useInventory';
import type { InventoryItem } from '../../../types/inventory.types';
import {
  FINDING_TYPES, FINDING_TYPE_LABELS, FINDING_SEVERITIES, FINDING_SEVERITY_COLORS,
  FINDING_STATUSES, FINDING_SOURCES, COMPLIANCE_STANDARDS,
} from '../../../utils/constants';
import type { Finding, FindingType, FindingSeverity } from '../../../types/finding.types';

function emptyForm(): Omit<Finding, 'id' | 'findingNo' | 'createdAt' | 'updatedAt'> {
  return {
    type: 'Zafiyet', source: 'Otomatik Tarama', severity: 'Orta', status: 'Yeni',
    title: '', description: '', evidence: '', affectedComponent: '',
    cveId: '', cvssScore: 0, cvssVector: '', cweId: '', tool: '',
    complianceStandard: '', complianceClause: '', auditPeriod: '', auditor: '',
    inventoryId: '', inventoryName: '',
    assignedTo: '', assignedDepartment: '',
    remediationOwner: '', remediationDueDate: '', remediationNote: '',
    verifiedBy: '', verifiedAt: '', riskAcceptanceReason: '',
    incidentId: '', incidentNo: '', changeId: '', changeNo: '',
    projectId: '', projectNo: '', sdlcItemId: '', sdlcItemNo: '',
    attachments: [], activityLog: [],
  };
}

interface Props {
  open: boolean;
  onClose: () => void;
  initialData?: Finding | null;
}

export default function FindingFormDialog({ open, onClose, initialData }: Props) {
  const { addFinding, updateFinding } = useFindings();
  const { allItems: inventoryItems } = useInventory();
  const isEdit = !!initialData?.id;
  const [form, setForm] = useState(emptyForm());

  useEffect(() => {
    if (open) {
      if (initialData) {
        const { id, findingNo, createdAt, updatedAt, ...rest } = initialData;
        void id; void findingNo; void createdAt; void updatedAt;
        setForm({ ...emptyForm(), ...rest });
      } else {
        setForm(emptyForm());
      }
    }
  }, [open, initialData]);

  const set = (field: string, value: unknown) => setForm(prev => ({ ...prev, [field]: value }));

  const handleInventoryChange = (invId: string) => {
    const inv = (inventoryItems as InventoryItem[]).find(i => i.id === invId);
    set('inventoryId', invId);
    set('inventoryName', inv?.name ?? '');
  };

  const handleSubmit = () => {
    if (isEdit && initialData) updateFinding(initialData.id, form);
    else addFinding(form);
    onClose();
  };

  const isCVE = form.type === 'Zafiyet' || form.type === 'GüvenlikTaraması';
  const isCompliance = form.type === 'DenetimBulgusu' || form.type === 'UyumAçığı';

  return (
    <FormDialog
      open={open}
      title={isEdit ? 'Bulgu Düzenle' : 'Yeni Bulgu'}
      onClose={onClose}
      onSubmit={handleSubmit}
      maxWidth="md"
    >
      <Grid container spacing={2}>

        {/* Temel Sınıflandırma */}
        <Grid size={{ xs: 12, md: 4 }}>
          <TextField select fullWidth label="Bulgu Tipi *" value={form.type}
            onChange={e => set('type', e.target.value as FindingType)}>
            {FINDING_TYPES.map(t => (
              <MenuItem key={t} value={t}>{FINDING_TYPE_LABELS[t]}</MenuItem>
            ))}
          </TextField>
        </Grid>
        <Grid size={{ xs: 12, md: 4 }}>
          <TextField select fullWidth label="Kaynak" value={form.source}
            onChange={e => set('source', e.target.value)}>
            {FINDING_SOURCES.map(s => <MenuItem key={s} value={s}>{s}</MenuItem>)}
          </TextField>
        </Grid>
        <Grid size={{ xs: 12, md: 4 }}>
          <TextField select fullWidth label="Önem Derecesi *" value={form.severity}
            onChange={e => set('severity', e.target.value as FindingSeverity)}>
            {FINDING_SEVERITIES.map(s => (
              <MenuItem key={s} value={s}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Chip label={s} color={FINDING_SEVERITY_COLORS[s]} size="small" />
                </Box>
              </MenuItem>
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
          <TextField fullWidth label="Etkilenen Bileşen / Endpoint" value={form.affectedComponent}
            onChange={e => set('affectedComponent', e.target.value)} />
        </Grid>
        <Grid size={{ xs: 12, md: 6 }}>
          <TextField select fullWidth label="Durum" value={form.status}
            onChange={e => set('status', e.target.value)}>
            {FINDING_STATUSES.map(s => <MenuItem key={s} value={s}>{s}</MenuItem>)}
          </TextField>
        </Grid>

        {/* Etkilenen Sistem */}
        <Grid size={{ xs: 12 }}>
          <Typography variant="subtitle2" color="text.secondary" sx={{ mt: 1, mb: 0.5 }}>
            Etkilenen Varlık
          </Typography>
        </Grid>
        <Grid size={{ xs: 12, md: 6 }}>
          <TextField select fullWidth label="Sistem / Varlık" value={form.inventoryId}
            onChange={e => handleInventoryChange(e.target.value)}>
            <MenuItem value="">— Seçiniz —</MenuItem>
            {(inventoryItems as InventoryItem[]).map(i => (
              <MenuItem key={i.id} value={i.id}>{i.name}</MenuItem>
            ))}
          </TextField>
        </Grid>
        <Grid size={{ xs: 12, md: 6 }}>
          <TextField fullWidth label="Tarama / Denetim Aracı" value={form.tool}
            onChange={e => set('tool', e.target.value)}
            placeholder="Nessus, Burp Suite, SonarQube, vb." />
        </Grid>

        {/* CVE alanları */}
        {isCVE && (
          <>
            <Grid size={{ xs: 12 }}>
              <Typography variant="subtitle2" color="text.secondary" sx={{ mt: 1, mb: 0.5 }}>
                CVE / Teknik Detaylar
              </Typography>
            </Grid>
            <Grid size={{ xs: 12, md: 4 }}>
              <TextField fullWidth label="CVE ID" value={form.cveId}
                onChange={e => set('cveId', e.target.value)}
                placeholder="CVE-2024-12345" />
            </Grid>
            <Grid size={{ xs: 12, md: 4 }}>
              <TextField fullWidth type="number" label="CVSS Skoru (0–10)" value={form.cvssScore || ''}
                onChange={e => set('cvssScore', parseFloat(e.target.value) || 0)}
                inputProps={{ min: 0, max: 10, step: 0.1 }} />
            </Grid>
            <Grid size={{ xs: 12, md: 4 }}>
              <TextField fullWidth label="CWE ID" value={form.cweId}
                onChange={e => set('cweId', e.target.value)}
                placeholder="CWE-79" />
            </Grid>
            <Grid size={{ xs: 12 }}>
              <TextField fullWidth label="CVSS Vektörü" value={form.cvssVector}
                onChange={e => set('cvssVector', e.target.value)}
                placeholder="CVSS:3.1/AV:N/AC:L/PR:N/UI:N/S:U/C:H/I:H/A:H" />
            </Grid>
          </>
        )}

        {/* Compliance alanları */}
        {isCompliance && (
          <>
            <Grid size={{ xs: 12 }}>
              <Typography variant="subtitle2" color="text.secondary" sx={{ mt: 1, mb: 0.5 }}>
                Uyum / Denetim Bilgileri
              </Typography>
            </Grid>
            <Grid size={{ xs: 12, md: 4 }}>
              <TextField select fullWidth label="Standart / Çerçeve" value={form.complianceStandard}
                onChange={e => set('complianceStandard', e.target.value)}>
                <MenuItem value="">— Seçiniz —</MenuItem>
                {COMPLIANCE_STANDARDS.map(s => <MenuItem key={s} value={s}>{s}</MenuItem>)}
              </TextField>
            </Grid>
            <Grid size={{ xs: 12, md: 4 }}>
              <TextField fullWidth label="Madde / Kontrol No" value={form.complianceClause}
                onChange={e => set('complianceClause', e.target.value)}
                placeholder="A.9.2.1" />
            </Grid>
            <Grid size={{ xs: 12, md: 4 }}>
              <TextField fullWidth label="Denetim Dönemi" value={form.auditPeriod}
                onChange={e => set('auditPeriod', e.target.value)}
                placeholder="2026 Q1" />
            </Grid>
            <Grid size={{ xs: 12, md: 6 }}>
              <TextField fullWidth label="Denetçi / Firma" value={form.auditor}
                onChange={e => set('auditor', e.target.value)} />
            </Grid>
          </>
        )}

        {/* Kanıt */}
        <Grid size={{ xs: 12 }}>
          <TextField fullWidth multiline rows={3} label="Teknik Kanıt / PoC" value={form.evidence}
            onChange={e => set('evidence', e.target.value)}
            placeholder="Ekran görüntüsü referansı, log satırları, saldırı payload'ı..." />
        </Grid>

        {/* Giderim */}
        <Grid size={{ xs: 12 }}>
          <Typography variant="subtitle2" color="text.secondary" sx={{ mt: 1, mb: 0.5 }}>
            Giderim
          </Typography>
        </Grid>
        <Grid size={{ xs: 12, md: 4 }}>
          <TextField fullWidth label="Giderim Sorumlusu" value={form.remediationOwner}
            onChange={e => set('remediationOwner', e.target.value)} />
        </Grid>
        <Grid size={{ xs: 12, md: 4 }}>
          <TextField fullWidth label="Atanan Kişi" value={form.assignedTo}
            onChange={e => set('assignedTo', e.target.value)} />
        </Grid>
        <Grid size={{ xs: 12, md: 4 }}>
          <TextField fullWidth type="date" label="Giderim Son Tarihi"
            value={form.remediationDueDate?.substring(0, 10) ?? ''}
            onChange={e => set('remediationDueDate', e.target.value)}
            InputLabelProps={{ shrink: true }} />
        </Grid>
        <Grid size={{ xs: 12 }}>
          <TextField fullWidth multiline rows={2} label="Giderim Planı / Notu" value={form.remediationNote}
            onChange={e => set('remediationNote', e.target.value)} />
        </Grid>

        {form.status === 'Kabul Edildi' && (
          <Grid size={{ xs: 12 }}>
            <TextField fullWidth multiline rows={2} label="Risk Kabul Gerekçesi *" value={form.riskAcceptanceReason}
              onChange={e => set('riskAcceptanceReason', e.target.value)} />
          </Grid>
        )}
      </Grid>
    </FormDialog>
  );
}
