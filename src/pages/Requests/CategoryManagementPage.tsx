import { useState } from 'react';
import {
  Box, Card, CardContent, Typography, Button, TextField,
  IconButton, Chip, Switch, FormControlLabel, Accordion,
  AccordionSummary, AccordionDetails, Table, TableHead, TableRow,
  TableCell, TableBody, Tooltip,
} from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import AddIcon from '@mui/icons-material/Add';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import SaveIcon from '@mui/icons-material/Save';
import CancelIcon from '@mui/icons-material/Cancel';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import { useNavigate } from 'react-router-dom';
import { v4 as uuidv4 } from 'uuid';
import { useRequests } from '../../hooks/useRequests';
import type { RequestCategory, RequestSubCategory } from '../../types/request.types';
import ConfirmDialog from '../../components/common/ConfirmDialog';

export default function CategoryManagementPage() {
  const navigate = useNavigate();
  const { categories, addCategory, updateCategory, deleteCategory } = useRequests();
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [editingSubCat, setEditingSubCat] = useState<{ catId: string; sub: RequestSubCategory } | null>(null);
  const [newSubName, setNewSubName] = useState('');
  const [addingSubCatId, setAddingSubCatId] = useState<string | null>(null);

  const handleToggleActive = (cat: RequestCategory) => {
    updateCategory(cat.id, { active: !cat.active });
  };

  const handleDeleteCategory = (id: string) => {
    deleteCategory(id);
    setDeleteId(null);
  };

  const handleAddSubCategory = (catId: string) => {
    if (!newSubName.trim()) return;
    const cat = categories.find(c => c.id === catId);
    if (!cat) return;
    const newSub: RequestSubCategory = {
      id: uuidv4(), name: newSubName.trim(),
      description: '', approvalRequired: false, slaHours: 24, active: true,
    };
    updateCategory(catId, { subCategories: [...cat.subCategories, newSub] });
    setNewSubName('');
    setAddingSubCatId(null);
  };

  const handleUpdateSubCategory = (catId: string, subId: string, updates: Partial<RequestSubCategory>) => {
    const cat = categories.find(c => c.id === catId);
    if (!cat) return;
    const subs = cat.subCategories.map(s => s.id === subId ? { ...s, ...updates } : s);
    updateCategory(catId, { subCategories: subs });
    setEditingSubCat(null);
  };

  const handleDeleteSubCategory = (catId: string, subId: string) => {
    const cat = categories.find(c => c.id === catId);
    if (!cat) return;
    updateCategory(catId, { subCategories: cat.subCategories.filter(s => s.id !== subId) });
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 3 }}>
        <IconButton onClick={() => navigate('/talepler')}>
          <ArrowBackIcon />
        </IconButton>
        <Typography variant="h5" fontWeight={700}>Kategori Yönetimi</Typography>
      </Box>

      <Box sx={{ mb: 2, display: 'flex', justifyContent: 'flex-end' }}>
        <Button variant="contained" startIcon={<AddIcon />}
          onClick={() => addCategory({
            type: 'Other', name: 'Yeni Kategori', description: '',
            icon: '📋', color: 'primary', subCategories: [],
            defaultAssignee: '', defaultDepartment: '', active: true,
          })}>
          Kategori Ekle
        </Button>
      </Box>

      {categories.map(cat => (
        <Accordion key={cat.id} sx={{ mb: 1 }}>
          <AccordionSummary expandIcon={<ExpandMoreIcon />}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flex: 1, pr: 2 }}>
              <Typography variant="h5">{cat.icon}</Typography>
              <Box sx={{ flex: 1 }}>
                <Typography variant="subtitle1" fontWeight={700}>{cat.name}</Typography>
                <Typography variant="caption" color="text.secondary">{cat.description}</Typography>
              </Box>
              <Chip label={`${cat.subCategories.length} alt kategori`} size="small" variant="outlined" />
              <FormControlLabel
                control={<Switch checked={cat.active} size="small"
                  onChange={() => handleToggleActive(cat)} />}
                label={cat.active ? 'Aktif' : 'Pasif'}
                onClick={e => e.stopPropagation()}
              />
              <Tooltip title="Sil">
                <IconButton size="small" color="error"
                  onClick={e => { e.stopPropagation(); setDeleteId(cat.id); }}>
                  <DeleteIcon fontSize="small" />
                </IconButton>
              </Tooltip>
            </Box>
          </AccordionSummary>
          <AccordionDetails>
            <Card variant="outlined">
              <CardContent sx={{ pb: '12px !important' }}>
                <Box sx={{ display: 'flex', gap: 2, mb: 2, flexWrap: 'wrap' }}>
                  <TextField size="small" label="Ad" value={cat.name}
                    onChange={e => updateCategory(cat.id, { name: e.target.value })} />
                  <TextField size="small" label="İkon" value={cat.icon} sx={{ width: 80 }}
                    onChange={e => updateCategory(cat.id, { icon: e.target.value })} />
                  <TextField size="small" label="Varsayılan Departman" value={cat.defaultDepartment}
                    onChange={e => updateCategory(cat.id, { defaultDepartment: e.target.value })} />
                </Box>
                <Typography variant="subtitle2" fontWeight={700} gutterBottom>Alt Kategoriler</Typography>
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell>Ad</TableCell>
                      <TableCell>SLA (saat)</TableCell>
                      <TableCell>Onay Gerekli</TableCell>
                      <TableCell>Aktif</TableCell>
                      <TableCell width={80}>İşlem</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {cat.subCategories.map(sub => (
                      <TableRow key={sub.id}>
                        {editingSubCat?.sub.id === sub.id ? (
                          <>
                            <TableCell>
                              <TextField size="small" value={editingSubCat.sub.name}
                                onChange={e => setEditingSubCat(prev => prev ? {
                                  ...prev, sub: { ...prev.sub, name: e.target.value },
                                } : null)} />
                            </TableCell>
                            <TableCell>
                              <TextField size="small" type="number" sx={{ width: 80 }}
                                value={editingSubCat.sub.slaHours}
                                onChange={e => setEditingSubCat(prev => prev ? {
                                  ...prev, sub: { ...prev.sub, slaHours: parseInt(e.target.value) || 0 },
                                } : null)} />
                            </TableCell>
                            <TableCell>
                              <Switch size="small" checked={editingSubCat.sub.approvalRequired}
                                onChange={e => setEditingSubCat(prev => prev ? {
                                  ...prev, sub: { ...prev.sub, approvalRequired: e.target.checked },
                                } : null)} />
                            </TableCell>
                            <TableCell>
                              <Switch size="small" checked={editingSubCat.sub.active}
                                onChange={e => setEditingSubCat(prev => prev ? {
                                  ...prev, sub: { ...prev.sub, active: e.target.checked },
                                } : null)} />
                            </TableCell>
                            <TableCell>
                              <IconButton size="small" color="primary"
                                onClick={() => handleUpdateSubCategory(cat.id, sub.id, editingSubCat!.sub)}>
                                <SaveIcon fontSize="small" />
                              </IconButton>
                              <IconButton size="small" onClick={() => setEditingSubCat(null)}>
                                <CancelIcon fontSize="small" />
                              </IconButton>
                            </TableCell>
                          </>
                        ) : (
                          <>
                            <TableCell>{sub.name}</TableCell>
                            <TableCell>{sub.slaHours > 0 ? `${sub.slaHours}s` : '—'}</TableCell>
                            <TableCell>
                              <Chip label={sub.approvalRequired ? 'Evet' : 'Hayır'}
                                color={sub.approvalRequired ? 'warning' : 'default'} size="small" />
                            </TableCell>
                            <TableCell>
                              <Chip label={sub.active ? 'Aktif' : 'Pasif'}
                                color={sub.active ? 'success' : 'default'} size="small" />
                            </TableCell>
                            <TableCell>
                              <IconButton size="small"
                                onClick={() => setEditingSubCat({ catId: cat.id, sub: { ...sub } })}>
                                <EditIcon fontSize="small" />
                              </IconButton>
                              <IconButton size="small" color="error"
                                onClick={() => handleDeleteSubCategory(cat.id, sub.id)}>
                                <DeleteIcon fontSize="small" />
                              </IconButton>
                            </TableCell>
                          </>
                        )}
                      </TableRow>
                    ))}
                    {addingSubCatId === cat.id ? (
                      <TableRow>
                        <TableCell colSpan={5}>
                          <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
                            <TextField size="small" label="Alt Kategori Adı" value={newSubName}
                              onChange={e => setNewSubName(e.target.value)}
                              onKeyDown={e => { if (e.key === 'Enter') handleAddSubCategory(cat.id); }}
                              autoFocus />
                            <Button size="small" variant="contained"
                              onClick={() => handleAddSubCategory(cat.id)}>
                              Ekle
                            </Button>
                            <Button size="small" onClick={() => { setAddingSubCatId(null); setNewSubName(''); }}>
                              İptal
                            </Button>
                          </Box>
                        </TableCell>
                      </TableRow>
                    ) : (
                      <TableRow>
                        <TableCell colSpan={5}>
                          <Button size="small" startIcon={<AddIcon />}
                            onClick={() => { setAddingSubCatId(cat.id); setNewSubName(''); }}>
                            Alt Kategori Ekle
                          </Button>
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </AccordionDetails>
        </Accordion>
      ))}

      <ConfirmDialog
        open={!!deleteId}
        title="Kategoriyi Sil"
        message="Bu kategoriyi ve tüm alt kategorileri silmek istediğinizden emin misiniz?"
        onConfirm={() => { if (deleteId) handleDeleteCategory(deleteId); }}
        onCancel={() => setDeleteId(null)}
      />
    </Box>
  );
}
