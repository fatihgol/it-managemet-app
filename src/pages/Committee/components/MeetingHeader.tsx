import {
  Box,
  Typography,
  Grid,
  Chip,
  Divider,
} from '@mui/material';
import EventIcon from '@mui/icons-material/Event';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import type { CommitteeMeeting } from '../../../types/committee.types';
import { formatDate } from '../../../utils/dateUtils';

const KATILIM_COLORS: Record<string, 'success' | 'warning' | 'info'> = {
  'Katıldı': 'success',
  'Özürlü': 'warning',
  'Davetli': 'info',
};

interface MeetingHeaderProps {
  meeting: CommitteeMeeting;
}

export default function MeetingHeader({ meeting }: MeetingHeaderProps) {
  return (
    <Box sx={{ mb: 4 }}>
      <Box sx={{
        background: 'linear-gradient(135deg, #1A3A6B 0%, #2d5a9e 100%)',
        borderRadius: 3,
        p: 3,
        color: '#fff',
        mb: 3,
      }}>
        <Typography variant="overline" sx={{ color: 'rgba(255,255,255,0.7)', letterSpacing: 2 }}>
          DEĞİŞİKLİK KOMİTESİ TOPLANTI TUTANAĞI
        </Typography>
        <Typography variant="h4" fontWeight={700} sx={{ mt: 0.5 }}>
          Toplantı No: {meeting.toplantıNo}
        </Typography>
        <Grid container spacing={3} sx={{ mt: 1 }}>
          <Grid size={{ xs: 'auto' }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <EventIcon fontSize="small" sx={{ opacity: 0.8 }} />
              <Typography variant="body2">{formatDate(meeting.tarih)}</Typography>
            </Box>
          </Grid>
          <Grid size={{ xs: 'auto' }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <AccessTimeIcon fontSize="small" sx={{ opacity: 0.8 }} />
              <Typography variant="body2">{meeting.baslamaSaati} - {meeting.bitisSaati}</Typography>
            </Box>
          </Grid>
          {meeting.yer && (
            <Grid size={{ xs: 'auto' }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <LocationOnIcon fontSize="small" sx={{ opacity: 0.8 }} />
                <Typography variant="body2">{meeting.yer}</Typography>
              </Box>
            </Grid>
          )}
        </Grid>
      </Box>

      <Box sx={{ mb: 2 }}>
        <Typography variant="subtitle1" fontWeight={700} sx={{ mb: 1 }}>Katılımcılar</Typography>
        <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
          {meeting.katilimcilar.map((k, idx) => (
            <Chip
              key={idx}
              label={`${k.ad} (${k.unvan})`}
              color={KATILIM_COLORS[k.katilimDurumu] ?? 'default'}
              size="small"
              variant={k.katilimDurumu === 'Özürlü' ? 'outlined' : 'filled'}
            />
          ))}
        </Box>
      </Box>

      {meeting.genelNotlar && (
        <Box sx={{ p: 2, bgcolor: 'grey.50', borderRadius: 2, border: '1px solid', borderColor: 'divider' }}>
          <Typography variant="subtitle2" fontWeight={700} gutterBottom>Genel Notlar</Typography>
          <Typography variant="body2">{meeting.genelNotlar}</Typography>
        </Box>
      )}

      <Divider sx={{ mt: 3 }} />
    </Box>
  );
}
