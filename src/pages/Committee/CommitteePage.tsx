import { Box, Card, CardContent, Typography, Grid, Button, Chip, Divider } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import EventIcon from '@mui/icons-material/Event';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';
import GroupsIcon from '@mui/icons-material/Groups';
import { useChangeRequests } from '../../hooks/useChangeRequests';
import { useCommittee } from '../../hooks/useCommittee';
import PageHeader from '../../components/layout/PageHeader';
import { formatDate } from '../../utils/dateUtils';

export default function CommitteePage() {
  const navigate = useNavigate();
  const { allRequests, getApprovedThisWeek, getApprovedLastWeek, getPostponed } = useChangeRequests();
  const { meetings } = useCommittee(allRequests);

  const thisWeek = getApprovedThisWeek();
  const lastWeek = getApprovedLastWeek();
  const postponed = getPostponed();

  return (
    <Box>
      <PageHeader
        title="Komite Yönetimi"
        subtitle="Değişiklik Komitesi toplantı tutanakları"
      />

      {/* Summary cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid size={{ xs: 12, md: 4 }}>
          <Card sx={{ borderTop: '4px solid #2E7D32' }}>
            <CardContent>
              <Typography variant="body2" color="text.secondary">Bu Hafta Onaylanan</Typography>
              <Typography variant="h3" fontWeight={700} color="#2E7D32">{thisWeek.length}</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid size={{ xs: 12, md: 4 }}>
          <Card sx={{ borderTop: '4px solid #1A3A6B' }}>
            <CardContent>
              <Typography variant="body2" color="text.secondary">Geçen Hafta Onaylanan</Typography>
              <Typography variant="h3" fontWeight={700} color="#1A3A6B">{lastWeek.length}</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid size={{ xs: 12, md: 4 }}>
          <Card sx={{ borderTop: '4px solid #F57C00' }}>
            <CardContent>
              <Typography variant="body2" color="text.secondary">Ertelenen Değişiklikler</Typography>
              <Typography variant="h3" fontWeight={700} color="#F57C00">{postponed.length}</Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Meeting list */}
      <Typography variant="h6" fontWeight={700} sx={{ mb: 2 }}>Toplantı Listesi</Typography>
      <Grid container spacing={2}>
        {meetings.map((meeting) => (
          <Grid key={meeting.id} size={{ xs: 12, md: 6, lg: 4 }}>
            <Card
              sx={{
                cursor: 'pointer',
                '&:hover': { boxShadow: 4, transform: 'translateY(-2px)' },
                transition: 'all 0.2s',
              }}
              onClick={() => navigate(`/komite/${meeting.id}`)}
            >
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1 }}>
                  <Typography variant="overline" color="text.secondary" fontSize="0.65rem">
                    Toplantı No: {meeting.toplantıNo}
                  </Typography>
                  <Button
                    size="small"
                    endIcon={<OpenInNewIcon fontSize="small" />}
                    onClick={(e) => { e.stopPropagation(); navigate(`/komite/${meeting.id}`); }}
                  >
                    Görüntüle
                  </Button>
                </Box>

                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                  <EventIcon fontSize="small" color="primary" />
                  <Typography variant="body1" fontWeight={700}>
                    {formatDate(meeting.tarih)}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {meeting.baslamaSaati} - {meeting.bitisSaati}
                  </Typography>
                </Box>

                {meeting.yer && (
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                    {meeting.yer}
                  </Typography>
                )}

                <Divider sx={{ my: 1.5 }} />

                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                  <GroupsIcon fontSize="small" color="action" />
                  <Typography variant="body2" color="text.secondary">
                    {meeting.katilimcilar.filter((k) => k.katilimDurumu === 'Katıldı').length} katılımcı
                  </Typography>
                </Box>

                <Box sx={{ display: 'flex', gap: 1 }}>
                  <Chip
                    label={`${meeting.buHaftaOnaylanan.length} Bu Hafta`}
                    size="small"
                    color="success"
                  />
                  <Chip
                    label={`${meeting.gecmisHaftalarErtelenen.length} Ertelenen`}
                    size="small"
                    color="warning"
                  />
                </Box>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>
    </Box>
  );
}
