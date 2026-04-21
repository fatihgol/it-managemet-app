import { useState } from 'react';
import {
  Box, Card, CardContent, Typography, Grid, TextField, Chip,
  Collapse, List, ListItemButton, ListItemText, Button, IconButton,
} from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import ExpandLessIcon from '@mui/icons-material/ExpandLess';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import { useNavigate } from 'react-router-dom';
import { useRequests } from '../../hooks/useRequests';
import PageHeader from '../../components/layout/PageHeader';

export default function RequestCatalog() {
  const navigate = useNavigate();
  const { categories } = useRequests();
  const [search, setSearch] = useState('');
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});

  const filtered = categories.filter(c => {
    if (!c.active) return false;
    if (!search) return true;
    const q = search.toLowerCase();
    return (
      c.name.toLowerCase().includes(q) ||
      c.description.toLowerCase().includes(q) ||
      c.subCategories.some(s => s.name.toLowerCase().includes(q))
    );
  });

  const toggle = (id: string) => setExpanded(prev => ({ ...prev, [id]: !prev[id] }));

  return (
    <Box>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
        <IconButton onClick={() => navigate('/talepler')}>
          <ArrowBackIcon />
        </IconButton>
        <Typography variant="h5" fontWeight={700}>Talep Kataloğu</Typography>
      </Box>

      <PageHeader
        title=""
        subtitle="İhtiyacınıza uygun kategoriyi seçerek talep oluşturun"
      />

      <Box sx={{ mb: 3 }}>
        <TextField
          fullWidth
          size="small"
          label="Kategori veya hizmet ara..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          sx={{ maxWidth: 480 }}
        />
      </Box>

      <Grid container spacing={3}>
        {filtered.map(cat => (
          <Grid key={cat.id} size={{ xs: 12, md: 6, lg: 4 }}>
            <Card
              sx={{
                height: '100%',
                border: '2px solid',
                borderColor: expanded[cat.id] ? `${cat.color}.main` : 'divider',
                transition: 'border-color 0.2s',
                '&:hover': { borderColor: `${cat.color}.main` },
              }}
            >
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', mb: 1 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Typography variant="h4">{cat.icon}</Typography>
                    <Box>
                      <Typography variant="subtitle1" fontWeight={700}>{cat.name}</Typography>
                      <Typography variant="caption" color="text.secondary">{cat.description}</Typography>
                    </Box>
                  </Box>
                  <Chip
                    label={`${cat.subCategories.filter(s => s.active).length} hizmet`}
                    size="small"
                    color={cat.color as never}
                    variant="outlined"
                  />
                </Box>

                <Button
                  fullWidth
                  variant={expanded[cat.id] ? 'contained' : 'outlined'}
                  color={cat.color as never}
                  size="small"
                  onClick={() => toggle(cat.id)}
                  endIcon={expanded[cat.id] ? <ExpandLessIcon /> : <ExpandMoreIcon />}
                  sx={{ mb: 1 }}
                >
                  {expanded[cat.id] ? 'Kapat' : 'Hizmetleri Göster'}
                </Button>

                <Collapse in={expanded[cat.id]}>
                  <List dense disablePadding>
                    {cat.subCategories
                      .filter(s => s.active)
                      .filter(s => !search || s.name.toLowerCase().includes(search.toLowerCase()))
                      .map(sub => (
                        <ListItemButton
                          key={sub.id}
                          onClick={() => navigate(`/talepler/yeni?cat=${cat.id}&sub=${sub.id}`)}
                          sx={{
                            borderRadius: 1, mb: 0.5,
                            border: '1px solid', borderColor: 'divider',
                            '&:hover': { borderColor: `${cat.color}.main`, bgcolor: `${cat.color}.50` },
                          }}
                        >
                          <ListItemText
                            primary={sub.name}
                            secondary={sub.slaHours > 0 ? `SLA: ${sub.slaHours} saat` : undefined}
                            primaryTypographyProps={{ variant: 'body2', fontWeight: 500 }}
                            secondaryTypographyProps={{ variant: 'caption' }}
                          />
                          <Box sx={{ display: 'flex', gap: 0.5, alignItems: 'center' }}>
                            {sub.approvalRequired && (
                              <Chip label="Onay" size="small" color="warning" />
                            )}
                            <ArrowForwardIcon fontSize="small" color="action" />
                          </Box>
                        </ListItemButton>
                      ))}
                  </List>
                </Collapse>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>
    </Box>
  );
}
