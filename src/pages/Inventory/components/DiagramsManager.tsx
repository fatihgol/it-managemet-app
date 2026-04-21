import { useState } from 'react';
import { v4 as uuidv4 } from 'uuid';
import {
  Box, Button, Card, CardContent, CardActions, Typography, Chip, Stack,
  Dialog, DialogTitle, DialogContent, DialogActions, TextField,
  Select, MenuItem, FormControl, InputLabel, ToggleButtonGroup, ToggleButton,
  Tooltip, IconButton, Divider, Alert,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import VisibilityIcon from '@mui/icons-material/Visibility';
import HistoryIcon from '@mui/icons-material/History';
import RestoreIcon from '@mui/icons-material/Restore';
import AccountTreeIcon from '@mui/icons-material/AccountTree';
import CodeIcon from '@mui/icons-material/Code';
import OpenInBrowserIcon from '@mui/icons-material/OpenInBrowser';
import type { DiagramItem, DiagramType, DiagramFormat, DiagramVersion } from '../../../types/inventory.types';
import MermaidRenderer from './MermaidRenderer';
import ExcalidrawEditor from './ExcalidrawEditor';
import DrawioEditor from './DrawioEditor';

const DIAGRAM_TYPE_LABELS: Record<DiagramType, string> = {
  topology: 'Topoloji', flow: 'Akış Diyagramı',
  architecture: 'Mimari Diyagram', sequence: 'Sıra Diyagramı', other: 'Diğer',
};

const DIAGRAM_TYPE_COLORS: Record<DiagramType, 'primary' | 'secondary' | 'success' | 'info' | 'default'> = {
  topology: 'primary', flow: 'secondary', architecture: 'success', sequence: 'info', other: 'default',
};

const FORMAT_LABELS: Record<DiagramFormat, string> = {
  drawio: 'Draw.io', mermaid: 'Mermaid', excalidraw: 'Excalidraw',
};

const DEFAULT_MERMAID = `graph TD
  A[Başlangıç] --> B{Karar}
  B -->|Evet| C[İşlem 1]
  B -->|Hayır| D[İşlem 2]
  C --> E[Bitiş]
  D --> E`;

interface NewDiagramForm {
  name: string; description: string;
  diagramType: DiagramType; format: DiagramFormat;
}
const EMPTY_FORM: NewDiagramForm = { name: '', description: '', diagramType: 'topology', format: 'mermaid' };

interface Props {
  value: DiagramItem[];
  onChange: (items: DiagramItem[]) => void;
  readOnly?: boolean;
}

export default function DiagramsManager({ value, onChange, readOnly = false }: Props) {
  const [createOpen, setCreateOpen] = useState(false);
  const [form, setForm] = useState<NewDiagramForm>(EMPTY_FORM);

  // Mermaid
  const [mermaidOpen, setMermaidOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [mermaidCode, setMermaidCode] = useState('');
  const [changeNote, setChangeNote] = useState('');

  // Excalidraw
  const [excalidrawOpen, setExcalidrawOpen] = useState(false);
  const [excalidrawValue, setExcalidrawValue] = useState('');

  // Draw.io
  const [drawioOpen, setDrawioOpen] = useState(false);
  const [drawioValue, setDrawioValue] = useState('');

  // Versions
  const [expandedVersions, setExpandedVersions] = useState<Set<string>>(new Set());

  /* ── Helpers ─────────────────────────────────────────── */
  const bumpVersion = (d: DiagramItem, content: string, note: string, now: string): DiagramItem => {
    const nextVer = d.currentVersion + 1;
    return {
      ...d, content, currentVersion: nextVer, updatedAt: now,
      versions: [...d.versions, { version: nextVer, content, changeNote: note || `v${nextVer}`, createdAt: now }],
    };
  };

  /* ── Create ─────────────────────────────────────────── */
  const handleCreate = () => {
    if (!form.name.trim()) return;
    const now = new Date().toISOString();
    const initialContent = form.format === 'mermaid' ? DEFAULT_MERMAID : '';
    const newItem: DiagramItem = {
      id: uuidv4(), name: form.name.trim(), description: form.description.trim(),
      diagramType: form.diagramType, format: form.format,
      content: initialContent, currentVersion: 1,
      versions: [{ version: 1, content: initialContent, changeNote: 'İlk versiyon', createdAt: now }],
      createdAt: now, updatedAt: now,
    };
    onChange([...value, newItem]);
    setCreateOpen(false);
    setForm(EMPTY_FORM);
    // Open editor immediately
    openEditor(newItem);
  };

  const openEditor = (item: DiagramItem) => {
    setEditingId(item.id);
    if (item.format === 'mermaid') {
      setMermaidCode(item.content); setChangeNote(''); setMermaidOpen(true);
    } else if (item.format === 'excalidraw') {
      setExcalidrawValue(item.content); setExcalidrawOpen(true);
    } else {
      setDrawioValue(item.content); setDrawioOpen(true);
    }
  };

  /* ── Mermaid save ─────────────────────────────────────── */
  const saveMermaid = () => {
    if (!editingId) return;
    const now = new Date().toISOString();
    onChange(value.map(d => d.id === editingId ? bumpVersion(d, mermaidCode, changeNote, now) : d));
    setMermaidOpen(false); setEditingId(null);
  };

  /* ── Excalidraw save ──────────────────────────────────── */
  const saveExcalidraw = (json: string) => {
    if (!editingId) return;
    const now = new Date().toISOString();
    onChange(value.map(d => d.id === editingId ? bumpVersion(d, json, '', now) : d));
    setEditingId(null);
  };

  /* ── Draw.io save ─────────────────────────────────────── */
  const saveDrawio = (xml: string) => {
    if (!editingId) return;
    const now = new Date().toISOString();
    onChange(value.map(d => d.id === editingId ? bumpVersion(d, xml, '', now) : d));
    setEditingId(null);
  };

  /* ── Delete ──────────────────────────────────────────── */
  const handleDelete = (id: string) => onChange(value.filter(d => d.id !== id));

  /* ── Restore version ─────────────────────────────────── */
  const restoreVersion = (diagramId: string, ver: DiagramVersion) => {
    const now = new Date().toISOString();
    onChange(value.map(d => {
      if (d.id !== diagramId) return d;
      const nextVer = d.currentVersion + 1;
      return {
        ...d, content: ver.content, currentVersion: nextVer, updatedAt: now,
        versions: [...d.versions, { version: nextVer, content: ver.content, changeNote: `v${ver.version}'den geri yüklendi`, createdAt: now }],
      };
    }));
  };

  const toggleVersions = (id: string) =>
    setExpandedVersions(prev => { const n = new Set(prev); n.has(id) ? n.delete(id) : n.add(id); return n; });

  /* ─────────────────────────────────────────────────────── */

  return (
    <Box>
      {!readOnly && (
        <Box sx={{ mb: 2 }}>
          <Button variant="outlined" startIcon={<AddIcon />} onClick={() => { setForm(EMPTY_FORM); setCreateOpen(true); }}>
            Yeni Diyagram
          </Button>
        </Box>
      )}

      {value.length === 0 && (
        <Alert severity="info" icon={<AccountTreeIcon />}>
          {readOnly ? 'Henüz diyagram eklenmemiş.' : 'Diyagram eklemek için butona tıklayın.'}
        </Alert>
      )}

      <Stack spacing={2}>
        {value.map(diagram => (
          <Card key={diagram.id} variant="outlined">
            <CardContent sx={{ pb: 0 }}>
              <Stack direction="row" alignItems="flex-start" spacing={1}>
                <Box sx={{ flex: 1 }}>
                  <Stack direction="row" alignItems="center" flexWrap="wrap" gap={0.5} sx={{ mb: 0.5 }}>
                    {diagram.format === 'drawio' && <OpenInBrowserIcon fontSize="small" color="error" />}
                    {diagram.format === 'mermaid' && <CodeIcon fontSize="small" color="primary" />}
                    {diagram.format === 'excalidraw' && <AccountTreeIcon fontSize="small" color="secondary" />}
                    <Typography variant="subtitle2" fontWeight={600}>{diagram.name}</Typography>
                    <Chip label={DIAGRAM_TYPE_LABELS[diagram.diagramType]} size="small"
                      color={DIAGRAM_TYPE_COLORS[diagram.diagramType]} variant="outlined" />
                    <Chip label={`v${diagram.currentVersion}`} size="small" variant="outlined" />
                    <Chip label={FORMAT_LABELS[diagram.format]} size="small"
                      color={diagram.format === 'drawio' ? 'error' : diagram.format === 'mermaid' ? 'primary' : 'secondary'} />
                  </Stack>
                  {diagram.description && (
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 0.5 }}>{diagram.description}</Typography>
                  )}
                  <Typography variant="caption" color="text.secondary">
                    Son güncelleme: {new Date(diagram.updatedAt).toLocaleString('tr-TR')}
                  </Typography>
                </Box>
              </Stack>

              {diagram.format === 'mermaid' && diagram.content && (
                <Box sx={{ mt: 1, maxHeight: 200, overflow: 'hidden', borderRadius: 1, border: '1px solid', borderColor: 'divider', p: 1 }}>
                  <MermaidRenderer code={diagram.content} minHeight={100} />
                </Box>
              )}
              {diagram.format === 'drawio' && diagram.content && (
                <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block' }}>
                  Draw.io XML: {diagram.content.length} karakter
                </Typography>
              )}
            </CardContent>

            <CardActions sx={{ pt: 0, flexWrap: 'wrap', gap: 0.5 }}>
              {readOnly ? (
                <Button size="small" startIcon={<VisibilityIcon />} onClick={() => openEditor(diagram)}>Görüntüle</Button>
              ) : (
                <>
                  <Button size="small" startIcon={<EditIcon />} onClick={() => openEditor(diagram)}>Düzenle</Button>
                  <Button size="small" color="error" startIcon={<DeleteIcon />} onClick={() => handleDelete(diagram.id)}>Sil</Button>
                </>
              )}
              <Tooltip title={expandedVersions.has(diagram.id) ? 'Geçmişi Gizle' : 'Versiyon Geçmişi'}>
                <IconButton size="small" onClick={() => toggleVersions(diagram.id)}>
                  <HistoryIcon fontSize="small" color={expandedVersions.has(diagram.id) ? 'primary' : undefined} />
                </IconButton>
              </Tooltip>
              <Typography variant="caption" color="text.secondary" sx={{ alignSelf: 'center' }}>
                {diagram.versions.length} versiyon
              </Typography>
            </CardActions>

            {expandedVersions.has(diagram.id) && (
              <Box sx={{ px: 2, pb: 2 }}>
                <Divider sx={{ mb: 1 }} />
                <Typography variant="caption" fontWeight={700} color="text.secondary" letterSpacing={0.5}>
                  VERSİYON GEÇMİŞİ
                </Typography>
                <Stack spacing={0.5} sx={{ mt: 1 }}>
                  {[...diagram.versions].reverse().map(ver => (
                    <Stack key={ver.version} direction="row" alignItems="center" justifyContent="space-between"
                      sx={{
                        px: 1.5, py: 0.75, borderRadius: 1,
                        bgcolor: ver.version === diagram.currentVersion ? 'primary.50' : 'grey.50',
                        border: '1px solid',
                        borderColor: ver.version === diagram.currentVersion ? 'primary.200' : 'grey.200',
                      }}>
                      <Box>
                        <Stack direction="row" alignItems="center" spacing={0.5}>
                          <Typography variant="caption" fontWeight={600}>v{ver.version}</Typography>
                          {ver.version === diagram.currentVersion && (
                            <Chip label="Aktif" size="small" color="primary" sx={{ height: 16, fontSize: 10 }} />
                          )}
                          <Typography variant="caption" color="text.secondary">— {ver.changeNote}</Typography>
                        </Stack>
                        <Typography variant="caption" color="text.secondary" display="block">
                          {new Date(ver.createdAt).toLocaleString('tr-TR')}
                        </Typography>
                      </Box>
                      {!readOnly && ver.version !== diagram.currentVersion && (
                        <Tooltip title="Bu versiyona geri yükle">
                          <IconButton size="small" onClick={() => restoreVersion(diagram.id, ver)}>
                            <RestoreIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                      )}
                    </Stack>
                  ))}
                </Stack>
              </Box>
            )}
          </Card>
        ))}
      </Stack>

      {/* ── Create Dialog ─────────────────────────────────── */}
      <Dialog open={createOpen} onClose={() => setCreateOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Yeni Diyagram Ekle</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ mt: 1 }}>
            <TextField label="Diyagram Adı *" fullWidth required value={form.name}
              onChange={e => setForm({ ...form, name: e.target.value })} />
            <TextField label="Açıklama" fullWidth multiline rows={2} value={form.description}
              onChange={e => setForm({ ...form, description: e.target.value })} />
            <FormControl fullWidth>
              <InputLabel>Diyagram Tipi</InputLabel>
              <Select label="Diyagram Tipi" value={form.diagramType}
                onChange={e => setForm({ ...form, diagramType: e.target.value as DiagramType })}>
                {(Object.entries(DIAGRAM_TYPE_LABELS) as [DiagramType, string][]).map(([v, l]) => (
                  <MenuItem key={v} value={v}>{l}</MenuItem>
                ))}
              </Select>
            </FormControl>
            <Box>
              <Typography variant="body2" gutterBottom fontWeight={500}>Format Seçimi</Typography>
              <ToggleButtonGroup exclusive size="small" value={form.format}
                onChange={(_, v) => v && setForm({ ...form, format: v as DiagramFormat })}>
                <ToggleButton value="drawio">
                  <OpenInBrowserIcon sx={{ mr: 0.5 }} fontSize="small" /> Draw.io
                </ToggleButton>
                <ToggleButton value="mermaid">
                  <CodeIcon sx={{ mr: 0.5 }} fontSize="small" /> Mermaid
                </ToggleButton>
                <ToggleButton value="excalidraw">
                  <AccountTreeIcon sx={{ mr: 0.5 }} fontSize="small" /> Excalidraw
                </ToggleButton>
              </ToggleButtonGroup>
              <Typography variant="caption" color="text.secondary" display="block" sx={{ mt: 0.5 }}>
                {form.format === 'drawio' && 'Tam özellikli Draw.io editörü (internet bağlantısı gerekir).'}
                {form.format === 'mermaid' && 'Metin tabanlı diyagram kodu, canlı önizleme.'}
                {form.format === 'excalidraw' && 'Sürükle-bırak görsel editör (offline çalışır).'}
              </Typography>
            </Box>
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setCreateOpen(false)}>İptal</Button>
          <Button variant="contained" onClick={handleCreate} disabled={!form.name.trim()}>
            Oluştur ve Düzenle
          </Button>
        </DialogActions>
      </Dialog>

      {/* ── Mermaid Editor ────────────────────────────────── */}
      <Dialog open={mermaidOpen} onClose={() => { setMermaidOpen(false); setEditingId(null); }}
        maxWidth="xl" fullWidth PaperProps={{ sx: { height: '90vh' } }}>
        <DialogTitle>{readOnly ? 'Mermaid Görüntüle' : 'Mermaid Düzenle'}</DialogTitle>
        <DialogContent sx={{ display: 'flex', gap: 2, overflow: 'hidden', pb: 0, minHeight: 0 }}>
          <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0, minHeight: 0 }}>
            <Typography variant="caption" fontWeight={700} color="text.secondary" sx={{ mb: 0.5 }}>KOD</Typography>
            <Box sx={{ flex: 1, border: '1px solid', borderColor: 'divider', borderRadius: 1, overflow: 'hidden', display: 'flex', flexDirection: 'column', minHeight: 0 }}>
              <textarea
                value={mermaidCode}
                onChange={e => setMermaidCode(e.target.value)}
                disabled={readOnly}
                style={{
                  flex: 1,
                  width: '100%',
                  padding: '8px',
                  fontFamily: 'monospace',
                  fontSize: 13,
                  lineHeight: 1.5,
                  resize: 'none',
                  border: 'none',
                  outline: 'none',
                  overflowY: 'auto',
                  boxSizing: 'border-box',
                  backgroundColor: readOnly ? '#f5f5f5' : '#fff',
                }}
              />
            </Box>
            {!readOnly && (
              <TextField label="Değişiklik Notu" size="small" value={changeNote}
                onChange={e => setChangeNote(e.target.value)} sx={{ mt: 1 }} />
            )}
          </Box>
          <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0, minHeight: 0 }}>
            <Typography variant="caption" fontWeight={700} color="text.secondary" sx={{ mb: 0.5 }}>CANLI ÖNİZLEME</Typography>
            <Box sx={{ flex: 1, overflow: 'auto', border: '1px solid', borderColor: 'divider', borderRadius: 1, p: 1, minHeight: 0 }}>
              <MermaidRenderer code={mermaidCode} minHeight={200} />
            </Box>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => { setMermaidOpen(false); setEditingId(null); }}>
            {readOnly ? 'Kapat' : 'İptal'}
          </Button>
          {!readOnly && <Button variant="contained" onClick={saveMermaid}>Kaydet (Yeni Versiyon)</Button>}
        </DialogActions>
      </Dialog>

      {/* ── Excalidraw ────────────────────────────────────── */}
      <ExcalidrawEditor
        open={excalidrawOpen}
        onClose={() => { setExcalidrawOpen(false); setEditingId(null); }}
        value={excalidrawValue}
        onChange={readOnly ? undefined : saveExcalidraw}
        readOnly={readOnly}
      />

      {/* ── Draw.io ───────────────────────────────────────── */}
      <DrawioEditor
        open={drawioOpen}
        onClose={() => { setDrawioOpen(false); setEditingId(null); }}
        value={drawioValue}
        onChange={readOnly ? undefined : saveDrawio}
        readOnly={readOnly}
      />
    </Box>
  );
}
