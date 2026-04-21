import { Box, Typography, Grid, Alert } from '@mui/material';
import type { ChangeRequest } from '../../../types/changeRequest.types';
import ChangeItemCard from './ChangeItemCard';

interface CommitteeSectionProps {
  title: string;
  subtitle?: string;
  color?: string;
  requests: ChangeRequest[];
  emptyMessage?: string;
}

export default function CommitteeSection({ title, subtitle, color = '#1A3A6B', requests, emptyMessage }: CommitteeSectionProps) {
  return (
    <Box sx={{ mb: 4 }}>
      <Box sx={{ borderLeft: `4px solid ${color}`, pl: 2, mb: 2 }}>
        <Typography variant="h6" fontWeight={700} color={color}>
          {title}
        </Typography>
        {subtitle && (
          <Typography variant="body2" color="text.secondary">{subtitle}</Typography>
        )}
        <Typography variant="caption" color="text.secondary">
          {requests.length} değişiklik
        </Typography>
      </Box>

      {requests.length === 0 ? (
        <Alert severity="info" variant="outlined" sx={{ maxWidth: 400 }}>
          {emptyMessage ?? 'Bu bölümde değişiklik bulunmamaktadır.'}
        </Alert>
      ) : (
        <Grid container spacing={2}>
          {requests.map((request) => (
            <Grid key={request.id} size={{ xs: 12, md: 6, lg: 4 }}>
              <ChangeItemCard request={request} />
            </Grid>
          ))}
        </Grid>
      )}
    </Box>
  );
}
