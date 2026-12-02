import AccessTimeIcon from '@mui/icons-material/AccessTime';
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth';
import EditIcon from '@mui/icons-material/Edit';
import GroupsIcon from '@mui/icons-material/Groups';
import LocationOnOutlinedIcon from '@mui/icons-material/LocationOnOutlined';
import {
  Alert,
  Avatar,
  Box,
  Button,
  Card,
  Chip,
  Stack,
  Typography,
} from '@mui/material';
import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';

import { AdminLayout } from '../../layouts/AdminLayout';
import { DetailPageSkeleton } from '../../components/LoadingSkeletons';
import { getEvent } from '../../services/events';
import { listGroups } from '../../services/groups';
import { getEventAttendanceReport, type EventAttendanceReport } from '../../services/reports';
import type { Event, Group } from '../../services/types';
import { formatTimeRange } from '../../utils/date';

export function EventDetailPage() {
  const { eventId } = useParams();
  const navigate = useNavigate();
  const [event, setEvent] = useState<Event | null>(null);
  const [groups, setGroups] = useState<Group[]>([]);
  const [loading, setLoading] = useState(true);
  const [report, setReport] = useState<EventAttendanceReport | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function load() {
      if (!eventId) {
        setError('Evento inválido.');
        setLoading(false);
        return;
      }

      try {
        const [loadedEvent, loadedGroups, loadedReport] = await Promise.all([
          getEvent(eventId),
          listGroups(),
          getEventAttendanceReport(eventId).catch(() => null),
        ]);
        setEvent(loadedEvent);
        setGroups(loadedGroups);
        setReport(loadedReport);
      } catch {
        setError('Não foi possível carregar o evento.');
      } finally {
        setLoading(false);
      }
    }

    void load();
  }, [eventId]);

  const eventGroups = useMemo(
    () => groups.filter((group) => event?.group_ids.includes(group.id)),
    [event, groups],
  );

  return (
    <AdminLayout title="Detalhe do Evento">
      {loading ? <DetailPageSkeleton /> : null}
      {error ? <Alert severity="error">{error}</Alert> : null}

      {event ? (
        <Stack spacing={3}>
          <Card variant="outlined" sx={{ p: { xs: 2, sm: 3 }, borderColor: '#cfd7e3' }}>
            <Stack direction={{ xs: 'column', md: 'row' }} spacing={3} alignItems={{ md: 'center' }}>
              <Box sx={{ width: 86, height: 92, borderRadius: 2, bgcolor: '#deebff', display: 'grid', placeItems: 'center' }}>
                <Box textAlign="center">
                  <Typography fontWeight={900}>
                    {new Date(`${event.date}T00:00:00`).toLocaleDateString('pt-BR', { month: 'short' }).replace('.', '').toUpperCase()}
                  </Typography>
                  <Typography variant="h4" fontWeight={900}>
                    {new Date(`${event.date}T00:00:00`).getDate()}
                  </Typography>
                </Box>
              </Box>
              <Box flex={1}>
                <Stack direction="row" spacing={1.5} flexWrap="wrap" alignItems="center">
                  <Typography variant="h4" fontWeight={900} color="primary.dark">
                    {event.name}
                  </Typography>
                  <Chip label={event.status === 'IN_PROGRESS' ? 'Em Andamento' : event.status === 'COMPLETED' ? 'Concluído' : 'Agendado'} sx={{ bgcolor: '#deebff', fontWeight: 800 }} />
                </Stack>
                <Stack direction="row" spacing={2} color="text.secondary" mt={1} flexWrap="wrap">
                  <Typography><AccessTimeIcon fontSize="inherit" /> {formatTimeRange(event.start_time, event.end_time)}</Typography>
                  <Typography><LocationOnOutlinedIcon fontSize="inherit" /> {event.location ?? 'Local não informado'}</Typography>
                </Stack>
              </Box>
              <Button variant="contained" startIcon={<EditIcon />} onClick={() => navigate(`/admin/events/${event.id}/edit`)}>
                Editar Evento
              </Button>
              <Button variant="outlined" onClick={() => navigate(`/admin/events/${event.id}/attendance`)}>
                Registrar Presença
              </Button>
            </Stack>
          </Card>

          <Stack direction={{ xs: 'column', md: 'row' }} spacing={3}>
            <InfoCard icon={<CalendarMonthIcon />} title="Informações" rows={[
              ['Data', new Date(`${event.date}T00:00:00`).toLocaleDateString('pt-BR')],
              ['Horário', formatTimeRange(event.start_time, event.end_time)],
              ['Recorrente', event.recurring ? 'Sim' : 'Não'],
            ]} />
            <Card variant="outlined" sx={{ flex: 1, minWidth: 0, p: { xs: 2, sm: 3 }, borderColor: '#cfd7e3' }}>
              <Stack direction="row" spacing={1.5} alignItems="center" mb={2}>
                <Avatar sx={{ bgcolor: '#ffd978', color: 'primary.dark' }}><GroupsIcon /></Avatar>
                <Typography variant="h5" fontWeight={900}>Grupos Vinculados</Typography>
              </Stack>
              <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                {eventGroups.length ? eventGroups.map((group) => (
                  <Chip key={group.id} label={group.name} sx={{ bgcolor: '#deebff', color: 'primary.dark', fontWeight: 800 }} />
                )) : <Typography color="text.secondary">Nenhum grupo vinculado.</Typography>}
              </Stack>
            </Card>
          </Stack>

          <Card variant="outlined" sx={{ p: { xs: 2, sm: 3 }, borderColor: '#cfd7e3' }}>
            <Typography variant="h5" fontWeight={900}>Presença</Typography>
            <Typography variant="h3" color="primary.dark" fontWeight={900} mt={2}>
              {event.attendance_member_ids.length}
            </Typography>
            <Typography color="text.secondary" fontWeight={700}>pessoas registradas</Typography>
            {report ? (
              <Typography color="primary.dark" fontWeight={800} mt={1}>
                Taxa de presença: {report.attendance_rate}%
              </Typography>
            ) : null}
          </Card>
        </Stack>
      ) : null}
    </AdminLayout>
  );
}

function InfoCard({ icon, rows, title }: { icon: React.ReactNode; rows: string[][]; title: string }) {
  return (
    <Card variant="outlined" sx={{ flex: 1, minWidth: 0, p: { xs: 2, sm: 3 }, borderColor: '#cfd7e3' }}>
      <Stack direction="row" spacing={1.5} alignItems="center" mb={2}>
        <Avatar sx={{ bgcolor: '#bfe9fb', color: 'primary.dark' }}>{icon}</Avatar>
        <Typography variant="h5" fontWeight={900}>{title}</Typography>
      </Stack>
      <Stack spacing={1.25}>
        {rows.map(([label, value]) => (
          <Stack key={label} direction={{ xs: 'column', sm: 'row' }} spacing={0.5} justifyContent="space-between" sx={{ overflowWrap: 'anywhere', bgcolor: '#f1f3f6', borderRadius: 2, p: 2 }}>
            <Typography color="text.secondary">{label}</Typography>
            <Typography fontWeight={800}>{value}</Typography>
          </Stack>
        ))}
      </Stack>
    </Card>
  );
}
