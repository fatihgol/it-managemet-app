import { Chip } from '@mui/material';
import type { ChangeStatus, Priority, UsageStatus } from '../../types/common.types';
import { STATUS_COLORS, PRIORITY_COLORS } from '../../utils/constants';

interface ChangeStatusChipProps {
  status: ChangeStatus;
  size?: 'small' | 'medium';
}

export function ChangeStatusChip({ status, size = 'small' }: ChangeStatusChipProps) {
  return (
    <Chip
      label={status}
      color={STATUS_COLORS[status]}
      size={size}
      variant="filled"
    />
  );
}

interface PriorityChipProps {
  priority: Priority;
  size?: 'small' | 'medium';
}

export function PriorityChip({ priority, size = 'small' }: PriorityChipProps) {
  return (
    <Chip
      label={priority}
      color={PRIORITY_COLORS[priority]}
      size={size}
      variant="outlined"
    />
  );
}

interface UsageStatusChipProps {
  status: UsageStatus;
  size?: 'small' | 'medium';
}

export function UsageStatusChip({ status, size = 'small' }: UsageStatusChipProps) {
  const colorMap: Record<UsageStatus, 'success' | 'default' | 'warning' | 'info'> = {
    Aktif: 'success',
    Pasif: 'default',
    Emekli: 'warning',
    Test: 'info',
  };
  return (
    <Chip
      label={status}
      color={colorMap[status]}
      size={size}
      variant="filled"
    />
  );
}
