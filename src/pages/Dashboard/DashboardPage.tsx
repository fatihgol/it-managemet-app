import {
  Grid,
  Card,
  CardContent,
  Typography,
  Box,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  IconButton,
} from '@mui/material';
import InventoryIcon from '@mui/icons-material/Inventory';
import ChangeCircleIcon from '@mui/icons-material/ChangeCircle';
import HourglassTopIcon from '@mui/icons-material/HourglassTop';
import BusinessIcon from '@mui/icons-material/Business';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';
import { useNavigate } from 'react-router-dom';
import { useInventory } from '../../hooks/useInventory';
import { useSuppliers } from '../../hooks/useSuppliers';
import { useChangeRequests } from '../../hooks/useChangeRequests';
import { ChangeStatusChip, PriorityChip } from '../../components/common/StatusChip';
import { formatDate } from '../../utils/dateUtils';

interface KpiCardProps {
  title: string;
  value: number;
  icon: React.ReactNode;
  color: string;
  subtitle?: string;
  onClick?: () => void;
}

function KpiCard({ title, value, icon, color, subtitle, onClick }: KpiCardProps) {
  return (
    <Card
      sx={{ cursor: onClick ? 'pointer' : 'default', '&:hover': onClick ? { boxShadow: 4 } : {} }}
      onClick={onClick}
    >
      <CardContent sx={{ p: 3 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Box>
            <Typography variant="body2" color="text.secondary" gutterBottom>
              {title}
            </Typography>
            <Typography variant="h3" fontWeight={700} color={color}>
              {value}
            </Typography>
            {subtitle && (
              <Typography variant="caption" color="text.secondary">
                {subtitle}
              </Typography>
            )}
          </Box>
          <Box
            sx={{
              width: 56,
              height: 56,
              borderRadius: '50%',
              backgroundColor: `${color}20`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color,
            }}
          >
            {icon}
          </Box>
        </Box>
      </CardContent>
    </Card>
  );
}

export default function DashboardPage() {
  const navigate = useNavigate();
  const { allItems } = useInventory();
  const { allSuppliers } = useSuppliers();
  const { allRequests } = useChangeRequests();

  const aktifEnvanter = allItems.filter((i) => i.usageStatus === 'Aktif').length;
  const aktifTedarikci = allSuppliers.filter((s) => s.aktif).length;
  const onayBekleyen = allRequests.filter((r) => r.durum === 'Onay Bekliyor').length;
  const acikDegisiklikler = allRequests.filter((r) => !['Tamamlandı', 'İptal Edildi', 'Reddedildi'].includes(r.durum)).length;

  const recentChanges = [...allRequests]
    .sort((a, b) => b.guncellenmeTarihi.localeCompare(a.guncellenmeTarihi))
    .slice(0, 8);

  return (
    <Box>
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <KpiCard
            title="Aktif Envanter"
            value={aktifEnvanter}
            icon={<InventoryIcon fontSize="large" />}
            color="#1A3A6B"
            subtitle={`${allItems.length} toplam kayıt`}
            onClick={() => navigate('/envanter')}
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <KpiCard
            title="Açık Değişiklikler"
            value={acikDegisiklikler}
            icon={<ChangeCircleIcon fontSize="large" />}
            color="#E87722"
            subtitle={`${allRequests.length} toplam talep`}
            onClick={() => navigate('/degisiklik-yonetimi')}
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <KpiCard
            title="Onay Bekleyen"
            value={onayBekleyen}
            icon={<HourglassTopIcon fontSize="large" />}
            color="#F57C00"
            subtitle="Değişiklik talebi"
            onClick={() => navigate('/degisiklik-yonetimi')}
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <KpiCard
            title="Aktif Tedarikçi"
            value={aktifTedarikci}
            icon={<BusinessIcon fontSize="large" />}
            color="#2E7D32"
            subtitle={`${allSuppliers.length} toplam tedarikçi`}
            onClick={() => navigate('/tedarikciler')}
          />
        </Grid>
      </Grid>

      <Card>
        <CardContent sx={{ p: 0 }}>
          <Box sx={{ px: 3, py: 2, borderBottom: '1px solid', borderColor: 'divider' }}>
            <Typography variant="h6" fontWeight={700}>
              Son Değişiklik Talepleri
            </Typography>
          </Box>
          <TableContainer>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>No</TableCell>
                  <TableCell>Başlık</TableCell>
                  <TableCell>Tip</TableCell>
                  <TableCell>Öncelik</TableCell>
                  <TableCell>Durum</TableCell>
                  <TableCell>Talep Tarihi</TableCell>
                  <TableCell>Talep Eden</TableCell>
                  <TableCell align="center">Detay</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {recentChanges.map((row) => (
                  <TableRow key={row.id} hover>
                    <TableCell>
                      <Typography variant="body2" fontWeight={600} color="primary.main">
                        {row.changeNo}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" sx={{ maxWidth: 260, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {row.baslik}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2">{row.degisiklikTipi}</Typography>
                    </TableCell>
                    <TableCell>
                      <PriorityChip priority={row.oncelik} />
                    </TableCell>
                    <TableCell>
                      <ChangeStatusChip status={row.durum} />
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2">{formatDate(row.talepTarihi)}</Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2">{row.talepEden}</Typography>
                    </TableCell>
                    <TableCell align="center">
                      <IconButton size="small" onClick={() => navigate(`/degisiklik-yonetimi/${row.id}`)}>
                        <OpenInNewIcon fontSize="small" />
                      </IconButton>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </CardContent>
      </Card>
    </Box>
  );
}
