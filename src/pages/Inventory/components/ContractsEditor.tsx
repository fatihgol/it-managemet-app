import { useRef, useState } from 'react';
import { v4 as uuidv4 } from 'uuid';
import {
  Box, Button, IconButton, Stack, Typography, Chip, Tooltip,
  Dialog, DialogTitle, DialogContent, DialogActions,
  TextField, MenuItem, Table, TableBody, TableCell,
  TableContainer, TableHead, TableRow, Paper, Alert,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import DescriptionIcon from '@mui/icons-material/Description';
import DownloadIcon from '@mui/icons-material/Download';
import AttachFileIcon from '@mui/icons-material/AttachFile';
import type { ContractDocument, ContractType } from '../../../types/inventory.types';

const CONTRACT_TYPES: { value: ContractType; label: string }[] = [
  { value: 'NDA', label: 'Gizlilik Sözleşmesi (NDA)' },
  { value: 'SLA', label: 'Hizmet Seviyesi Sözleşmesi (SLA)' },
  { value: 'ServiceAgreement', label: 'Hizmet Sözleşmesi' },
  { value: 'SupportAgreement', label: 'Destek Sözleşmesi' },
  { value: 'MaintenanceAgreement', label: 'Bakım Sözleşmesi' },
  { value: 'PurchaseAgreement', label: 'Satın Alma Sözleşmesi' },
  { value: 'AdditionalAgreement', label: 'Ek Sözleşme' },
  { value: 'Other', label: 'Diğer' },
];

const EMPTY: Omit<ContractDocument, 'id' | 'uploadedAt'> = {
  contractType: '', contractName: '', contractNo: '',
  startDate: '', endDate: '', description: '',
  fileName: '', fileContent: '', fileType: '',
};

interface Props {
  value: ContractDocument[];
  onChange: (docs: ContractDocument[]) => void;
  readOnly?: boolean;
}

export default function ContractsEditor({ value, onChange, readOnly = false }: Props) {
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<ContractDocument | null>(null);
  const [form, setForm] = useState<Omit<ContractDocument, 'id' | 'uploadedAt'>>(EMPTY);
  const fileRef = useRef<HTMLInputElement>(null);

  const openAdd = () => { setEditing(null); setForm(EMPTY); setOpen(true); };
  const openEdit = (d: ContractDocument) => {
    setEditing(d);
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { id, uploadedAt, ...rest } = d;
    setForm(rest);
    setOpen(true);
  };

  const handleSave = () => {
    if (!form.contractName.trim()) return;
    const now = new Date().toISOString();
    if (editing) {
      onChange(value.map(d => d.id === editing.id ? { ...form, id: editing.id, uploadedAt: editing.uploadedAt } : d));
    } else {
      onChange([...value, { ...form, id: uuidv4(), uploadedAt: now }]);
    }
    setOpen(false);
  };

  const handleDelete = (id: string) => onChange(value.filter(d => d.id !== id));

  const set = (f: keyof typeof form, v: unknown) => setForm(prev => ({ ...prev, [f]: v }));

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const base64 = (reader.result as string).split(',')[1] ?? '';
      set('fileName', file.name);
      set('fileContent', base64);
      set('fileType', file.type);
    };
    reader.readAsDataURL(file);
    // reset so same file can be re-selected
    e.target.value = '';
  };

  const downloadFile = (doc: ContractDocument) => {
    if (!doc.fileContent) return;
    const dataUrl = `data:${doc.fileType || 'application/octet-stream'};base64,${doc.fileContent}`;
    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = doc.fileName;
    a.click();
  };

  const viewFile = (doc: ContractDocument) => {
    if (!doc.fileContent) return;
    const dataUrl = `data:${doc.fileType || 'application/octet-stream'};base64,${doc.fileContent}`;
    window.open(dataUrl, '_blank');
  };

  return (
    <Box>
      {!readOnly && (
        <Box sx={{ mb: 2 }}>
          <Button variant="outlined" startIcon={<AddIcon />} onClick={openAdd}>
            Sözleşme Ekle
          </Button>
        </Box>
      )}

      {value.length === 0 ? (
        <Alert severity="info" icon={<DescriptionIcon />}>
          {readOnly ? 'Henüz sözleşme eklenmemiş.' : 'Sözleşme eklemek için butona tıklayın.'}
        </Alert>
      ) : (
        <TableContainer component={Paper} variant="outlined">
          <Table size="small">
            <TableHead>
              <TableRow sx={{ bgcolor: 'grey.50' }}>
                <TableCell sx={{ fontWeight: 700 }}>Sözleşme Adı</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Tip</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Sözleşme No</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Başlangıç</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Bitiş</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Dosya</TableCell>
                {!readOnly && <TableCell sx={{ fontWeight: 700, width: 100 }} />}
              </TableRow>
            </TableHead>
            <TableBody>
              {value.map(doc => (
                <TableRow key={doc.id} hover>
                  <TableCell>
                    <Typography variant="body2" fontWeight={600}>{doc.contractName}</Typography>
                    {doc.description && (
                      <Typography variant="caption" color="text.secondary">{doc.description}</Typography>
                    )}
                  </TableCell>
                  <TableCell>
                    {doc.contractType
                      ? <Chip label={CONTRACT_TYPES.find(t => t.value === doc.contractType)?.label ?? doc.contractType}
                          size="small" color="primary" variant="outlined" />
                      : <Typography variant="caption" color="text.disabled">—</Typography>}
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2">{doc.contractNo || '—'}</Typography>
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2">{doc.startDate || '—'}</Typography>
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2"
                      color={doc.endDate && new Date(doc.endDate) < new Date() ? 'error' : 'inherit'}>
                      {doc.endDate || '—'}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    {doc.fileName ? (
                      <Stack direction="row" alignItems="center" spacing={0.5}>
                        <AttachFileIcon fontSize="small" color="action" />
                        <Typography variant="caption" sx={{ maxWidth: 120, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {doc.fileName}
                        </Typography>
                        <Tooltip title="Görüntüle">
                          <IconButton size="small" onClick={() => viewFile(doc)}>
                            <DescriptionIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="İndir">
                          <IconButton size="small" onClick={() => downloadFile(doc)}>
                            <DownloadIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                      </Stack>
                    ) : (
                      <Typography variant="caption" color="text.disabled">Yok</Typography>
                    )}
                  </TableCell>
                  {!readOnly && (
                    <TableCell>
                      <Tooltip title="Düzenle">
                        <IconButton size="small" onClick={() => openEdit(doc)}><EditIcon fontSize="small" /></IconButton>
                      </Tooltip>
                      <Tooltip title="Sil">
                        <IconButton size="small" color="error" onClick={() => handleDelete(doc.id)}><DeleteIcon fontSize="small" /></IconButton>
                      </Tooltip>
                    </TableCell>
                  )}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      {/* Add/Edit Dialog */}
      <Dialog open={open} onClose={() => setOpen(false)} maxWidth="md" fullWidth>
        <DialogTitle>{editing ? 'Sözleşme Düzenle' : 'Yeni Sözleşme Ekle'}</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ mt: 1 }}>
            <Stack direction="row" spacing={2}>
              <TextField label="Sözleşme Adı *" fullWidth value={form.contractName}
                onChange={e => set('contractName', e.target.value)} />
              <TextField select label="Sözleşme Tipi" fullWidth value={form.contractType}
                onChange={e => set('contractType', e.target.value)}>
                <MenuItem value=""><em>Seçiniz</em></MenuItem>
                {CONTRACT_TYPES.map(t => <MenuItem key={t.value} value={t.value}>{t.label}</MenuItem>)}
              </TextField>
            </Stack>
            <TextField label="Sözleşme No" fullWidth value={form.contractNo}
              onChange={e => set('contractNo', e.target.value)} />
            <Stack direction="row" spacing={2}>
              <TextField label="Başlangıç Tarihi" type="date" fullWidth value={form.startDate}
                onChange={e => set('startDate', e.target.value)}
                InputLabelProps={{ shrink: true }} />
              <TextField label="Bitiş Tarihi" type="date" fullWidth value={form.endDate}
                onChange={e => set('endDate', e.target.value)}
                InputLabelProps={{ shrink: true }} />
            </Stack>
            <TextField label="Açıklama" fullWidth multiline rows={2} value={form.description}
              onChange={e => set('description', e.target.value)} />

            {/* File Upload */}
            <Box>
              <Typography variant="body2" fontWeight={500} sx={{ mb: 0.5 }}>Doküman</Typography>
              <input
                ref={fileRef}
                type="file"
                accept=".pdf,.doc,.docx,.xls,.xlsx,.png,.jpg,.jpeg"
                style={{ display: 'none' }}
                onChange={handleFileChange}
              />
              <Stack direction="row" spacing={1} alignItems="center">
                <Button variant="outlined" size="small" startIcon={<AttachFileIcon />}
                  onClick={() => fileRef.current?.click()}>
                  {form.fileName ? 'Dosyayı Değiştir' : 'Dosya Seç'}
                </Button>
                {form.fileName && (
                  <Chip
                    label={form.fileName} size="small"
                    onDelete={() => { set('fileName', ''); set('fileContent', ''); set('fileType', ''); }}
                  />
                )}
              </Stack>
              <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.5 }}>
                PDF, Word, Excel, PNG, JPG desteklenir
              </Typography>
            </Box>
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpen(false)}>İptal</Button>
          <Button variant="contained" onClick={handleSave} disabled={!form.contractName.trim()}>
            {editing ? 'Güncelle' : 'Ekle'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
