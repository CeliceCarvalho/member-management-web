import AccessTimeIcon from '@mui/icons-material/AccessTime';
import { Box, Card, CardContent, Chip, Stack, Typography } from '@mui/material';

import type { Event } from '../services/types';
import { formatDateParts, formatTimeRange } from '../utils/date';

type EventSummaryCardProps = {
  event: Event;
  label?: string;
};

export function EventSummaryCard({ event, label }: EventSummaryCardProps) {
  const dateParts = formatDateParts(event.date);

  return (
    <Card variant="outlined" sx={{ borderColor: '#c7cfd6' }}>
      <CardContent sx={{ display: 'flex', gap: 2, alignItems: 'flex-start' }}>
        <Box
          sx={{
            width: 58,
            height: 68,
            borderRadius: 2,
            bgcolor: 'secondary.main',
            color: 'primary.dark',
            display: 'grid',
            placeItems: 'center',
            flexShrink: 0,
          }}
        >
          <Box textAlign="center">
            <Typography fontWeight={800} fontSize={13} lineHeight="16px">
              {dateParts.month}
            </Typography>
            <Typography fontWeight={800} fontSize={18} lineHeight="24px">
              {dateParts.day}
            </Typography>
          </Box>
        </Box>

        <Stack flex={1} spacing={0.75} sx={{ minWidth: 0, overflowWrap: 'anywhere' }}>
          {label ? (
            <Typography variant="caption" color="text.secondary" fontWeight={700}>
              {label}
            </Typography>
          ) : null}
          <Typography variant="h6" fontWeight={800}>
            {event.name}
          </Typography>
          <Stack direction="row" spacing={0.75} alignItems="center" color="primary.dark">
            <AccessTimeIcon fontSize="small" />
            <Typography fontWeight={700} fontSize={14}>
              {formatTimeRange(event.start_time, event.end_time)}
            </Typography>
          </Stack>
        </Stack>

        <Chip
          label={event.status === 'IN_PROGRESS' ? 'Em andamento' : 'Evento'}
          sx={{
            display: { xs: 'none', sm: 'inline-flex' },
            bgcolor: event.status === 'IN_PROGRESS' ? '#fff6d8' : '#deebff',
            color: event.status === 'IN_PROGRESS' ? '#6b5800' : '#00566f',
            fontWeight: 700,
          }}
        />
      </CardContent>
    </Card>
  );
}
