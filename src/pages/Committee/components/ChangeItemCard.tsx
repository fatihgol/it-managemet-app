import {
  Card,
  CardContent,
  Typography,
  Box,
  Chip,
  Grid,
  Divider,
} from '@mui/material';
import type { ChangeRequest } from '../../../types/changeRequest.types';
import { ChangeStatusChip, PriorityChip } from '../../../components/common/StatusChip';
import { formatDate } from '../../../utils/dateUtils';
import { useNavigate } from 'react-router-dom';

interface ChangeItemCardProps {
  request: ChangeRequest;
}

export default function ChangeItemCard({ request }: ChangeItemCardProps) {
  const navigate = useNavigate();

  return (
    <Card
      variant="outlined"
      sx={{
        cursor: 'pointer',
        '&:hover': { boxShadow: 3, borderColor: 'primary.main' },
        transition: 'all 0.2s',
      }}
      onClick={() => navigate(`/degisiklik-yonetimi/${request.id}`)}
    >
      <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
        <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 1, mb: 1 }}>
          <Typography variant="body2" fontWeight={700} color="primary.main">
            {request.changeNo}
          </Typography>
          <Box sx={{ display: 'flex', gap: 0.5, flexShrink: 0 }}>
            <PriorityChip priority={request.oncelik} />
            <ChangeStatusChip status={request.durum} />
          </Box>
        </Box>

        <Typography variant="body1" fontWeight={600} sx={{ mb: 1 }}>
          {request.baslik}
        </Typography>

        <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap', mb: 1.5 }}>
          {request.etkilenenSistemlerAd.map((s) => (
            <Chip key={s} label={s} size="small" color="primary" variant="outlined" />
          ))}
        </Box>

        <Divider sx={{ mb: 1.5 }} />

        <Grid container spacing={1}>
          <Grid size={{ xs: 6 }}>
            <Typography variant="caption" color="text.secondary" display="block">Talep Eden</Typography>
            <Typography variant="body2" fontWeight={600}>{request.talepEden}</Typography>
          </Grid>
          <Grid size={{ xs: 6 }}>
            <Typography variant="caption" color="text.secondary" display="block">IT Sorumlusu</Typography>
            <Typography variant="body2" fontWeight={600}>{request.itSorumlusu}</Typography>
          </Grid>
          {request.planlanenBaslangic && (
            <Grid size={{ xs: 6 }}>
              <Typography variant="caption" color="text.secondary" display="block">Planlanan Başlangıç</Typography>
              <Typography variant="body2">{formatDate(request.planlanenBaslangic)}</Typography>
            </Grid>
          )}
          {request.planlanenBitis && (
            <Grid size={{ xs: 6 }}>
              <Typography variant="caption" color="text.secondary" display="block">Planlanan Bitiş</Typography>
              <Typography variant="body2">{formatDate(request.planlanenBitis)}</Typography>
            </Grid>
          )}
        </Grid>
      </CardContent>
    </Card>
  );
}
