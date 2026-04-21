import { useParams, useNavigate } from 'react-router-dom';
import { Box, Button, Typography } from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import { useChangeRequests } from '../../hooks/useChangeRequests';
import { useCommittee } from '../../hooks/useCommittee';
import MeetingHeader from './components/MeetingHeader';
import CommitteeSection from './components/CommitteeSection';

export default function CommitteeMeetingView() {
  const { meetingId } = useParams<{ meetingId: string }>();
  const navigate = useNavigate();
  const { allRequests } = useChangeRequests();
  const { getMeetingById, resolveChanges } = useCommittee(allRequests);

  const meeting = getMeetingById(meetingId ?? '');

  if (!meeting) {
    return (
      <Box>
        <Button startIcon={<ArrowBackIcon />} onClick={() => navigate('/komite')}>Geri</Button>
        <Typography sx={{ mt: 2 }}>Toplantı bulunamadı.</Typography>
      </Box>
    );
  }

  const buHaftaOnaylanan = resolveChanges(meeting.buHaftaOnaylanan);
  const gecenHaftaOnaylanan = resolveChanges(meeting.gecenHaftaOnaylanan);
  const gecmisHaftalarErtelenen = resolveChanges(meeting.gecmisHaftalarErtelenen);

  return (
    <Box>
      <Button startIcon={<ArrowBackIcon />} onClick={() => navigate('/komite')} sx={{ mb: 2 }}>
        Komite Listesi
      </Button>

      <MeetingHeader meeting={meeting} />

      <CommitteeSection
        title="Bu Hafta Onaylanan Değişiklikler"
        color="#2E7D32"
        requests={buHaftaOnaylanan}
        emptyMessage="Bu hafta onaylanan değişiklik bulunmamaktadır."
      />

      <CommitteeSection
        title="Geçen Hafta Onaylanan Değişiklikler"
        color="#1A3A6B"
        requests={gecenHaftaOnaylanan}
        emptyMessage="Geçen hafta onaylanan değişiklik bulunmamaktadır."
      />

      <CommitteeSection
        title="Geçmiş Haftalardan Ertelenen Değişiklikler"
        subtitle="Önceki toplantılardan devam eden, henüz sonuçlandırılmamış değişiklikler"
        color="#F57C00"
        requests={gecmisHaftalarErtelenen}
        emptyMessage="Ertelenen değişiklik bulunmamaktadır."
      />
    </Box>
  );
}
