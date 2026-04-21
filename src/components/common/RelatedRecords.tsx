import { Box, Card, CardContent, Typography, Chip, IconButton, Tooltip, Divider, Button } from '@mui/material';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';
import LinkOffIcon from '@mui/icons-material/LinkOff';
import AddLinkIcon from '@mui/icons-material/AddLink';
import { useNavigate } from 'react-router-dom';

export type RelatedRecordType = 'incident' | 'problem' | 'knownError' | 'request' | 'change' | 'project' | 'sdlc';

export interface RelatedRecord {
  id: string;
  no: string;
  title: string;
  type: RelatedRecordType;
  status: string;
  path: string;
}

const TYPE_LABELS: Record<RelatedRecordType, string> = {
  incident: 'Olay',
  problem: 'Problem',
  knownError: 'Bilinen Hata',
  request: 'Talep',
  change: 'Değişiklik',
  project: 'Proje',
  sdlc: 'SDLC',
};

const TYPE_COLORS: Record<RelatedRecordType, 'error' | 'warning' | 'secondary' | 'primary' | 'info' | 'success' | 'default'> = {
  incident: 'error',
  problem: 'warning',
  knownError: 'secondary',
  request: 'primary',
  change: 'info',
  project: 'success',
  sdlc: 'default',
};

interface RelatedRecordsProps {
  records: RelatedRecord[];
  title?: string;
  onAdd?: () => void;
  onRemove?: (id: string) => void;
}

export default function RelatedRecords({ records, title = 'İlişkili Kayıtlar', onAdd, onRemove }: RelatedRecordsProps) {
  const navigate = useNavigate();

  return (
    <Card variant="outlined">
      <CardContent sx={{ pb: '12px !important' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1 }}>
          <Typography variant="subtitle2" fontWeight={700}>{title}</Typography>
          {onAdd && (
            <Button size="small" startIcon={<AddLinkIcon />} onClick={onAdd} variant="outlined">
              İlişkilendir
            </Button>
          )}
        </Box>
        {records.length === 0 ? (
          <Typography variant="body2" color="text.secondary" sx={{ py: 1 }}>
            İlişkili kayıt yok
          </Typography>
        ) : (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
            {records.map((rec, idx) => (
              <Box key={rec.id}>
                {idx > 0 && <Divider sx={{ my: 0.5 }} />}
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Chip
                    label={TYPE_LABELS[rec.type]}
                    color={TYPE_COLORS[rec.type]}
                    size="small"
                    sx={{ minWidth: 80, fontSize: '0.7rem' }}
                  />
                  <Box sx={{ flex: 1, minWidth: 0 }}>
                    <Typography variant="body2" fontWeight={600} color="primary.main" sx={{ cursor: 'pointer' }}
                      onClick={() => navigate(rec.path)}>
                      {rec.no}
                    </Typography>
                    <Typography variant="caption" color="text.secondary" noWrap>
                      {rec.title}
                    </Typography>
                  </Box>
                  <Chip label={rec.status} size="small" variant="outlined" sx={{ fontSize: '0.7rem' }} />
                  <Tooltip title="Aç">
                    <IconButton size="small" onClick={() => navigate(rec.path)}>
                      <OpenInNewIcon fontSize="small" />
                    </IconButton>
                  </Tooltip>
                  {onRemove && (
                    <Tooltip title="Bağlantıyı Kaldır">
                      <IconButton size="small" color="error" onClick={() => onRemove(rec.id)}>
                        <LinkOffIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                  )}
                </Box>
              </Box>
            ))}
          </Box>
        )}
      </CardContent>
    </Card>
  );
}
