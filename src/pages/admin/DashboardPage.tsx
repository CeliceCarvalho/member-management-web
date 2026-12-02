import CalendarMonthIcon from '@mui/icons-material/CalendarMonth';
import GroupsIcon from '@mui/icons-material/Groups';
import PeopleAltIcon from '@mui/icons-material/PeopleAlt';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import { Alert, Avatar, Card, Chip, Stack, Typography } from '@mui/material';
import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';

import { ListPageSkeleton } from '../../components/LoadingSkeletons';
import { AdminLayout } from '../../layouts/AdminLayout';
import { listEvents } from '../../services/events';
import { listGroups } from '../../services/groups';
import { listMembers } from '../../services/members';
import type { Event, Group, Member } from '../../services/types';
import { formatTimeRange } from '../../utils/date';

export function DashboardPage() {
  const navigate = useNavigate();
  const [members, setMembers] = useState<Member[]>([]);
  const [events, setEvents] = useState<Event[]>([]);
  const [groups, setGroups] = useState<Group[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function load() {
      try {
        const [loadedMembers, loadedEvents, loadedGroups] = await Promise.all([
          listMembers(),
          listEvents(),
          listGroups(),
        ]);
        setMembers(loadedMembers);
        setEvents(loadedEvents);
        setGroups(loadedGroups);
      } catch {
        setError('Não foi possível carregar o dashboard.');
      } finally {
        setLoading(false);
      }
    }

    void load();
  }, []);

  const activeMembers = members.filter((member) => member.status === 'ACTIVE').length;
  const upcomingEvents = useMemo(
    () =>
      [...events]
        .filter((event) => event.status !== 'COMPLETED' && event.status !== 'CANCELLED')
        .sort((a, b) => new Date(`${a.date}T${a.start_time}`).getTime() - new Date(`${b.date}T${b.start_time}`).getTime())
        .slice(0, 4),
    [events],
  );

  return (
    <AdminLayout title="Dashboard">
      {loading ? <ListPageSkeleton /> : null}
      {error ? <Alert severity="error">{error}</Alert> : null}
      {!loading && !error ? (
        <Stack spacing={3}>
          <Stack sx={{ display: 'grid', gridTemplateColumns: { xs: 'repeat(2, minmax(0, 1fr))', lg: 'repeat(4, minmax(0, 1fr))' }, gap: { xs: 1.5, sm: 3 } }}>
            <MetricCard icon={<PeopleAltIcon />} label="Membros ativos" value={activeMembers.toLocaleString('pt-BR')} />
            <MetricCard icon={<CalendarMonthIcon />} label="Eventos cadastrados" value={events.length.toString()} />
            <MetricCard icon={<GroupsIcon />} label="Grupos ativos" value={groups.filter((group) => group.active).length.toString()} />
            <MetricCard icon={<TrendingUpIcon />} label="Presenças registradas" value={events.reduce((total, event) => total + event.attendance_member_ids.length, 0).toString()} />
          </Stack>

          <Card variant="outlined" sx={{ p: { xs: 2, sm: 3 }, borderColor: '#d7dee8' }}>
            <Typography variant="h5" fontWeight={900} mb={2}>
              Próximos Eventos
            </Typography>
            <Stack spacing={2}>
              {upcomingEvents.map((event) => (
                <Card key={event.id} variant="outlined" onClick={() => navigate(`/admin/events/${event.id}`)} sx={{ p: 2, borderColor: '#c7cfd6', cursor: 'pointer' }}>
                  <Stack direction={{ xs: 'column', md: 'row' }} spacing={2} alignItems={{ md: 'center' }}>
                    <Avatar sx={{ bgcolor: '#deebff', color: 'primary.dark' }}>
                      <CalendarMonthIcon />
                    </Avatar>
                    <Stack flex={1}>
                      <Typography fontWeight={900}>{event.name}</Typography>
                      <Typography color="text.secondary">{formatTimeRange(event.start_time, event.end_time)}</Typography>
                    </Stack>
                    <Chip label={event.status === 'IN_PROGRESS' ? 'Em andamento' : 'Agendado'} sx={{ bgcolor: '#deebff', fontWeight: 800 }} />
                  </Stack>
                </Card>
              ))}
              {!upcomingEvents.length ? <Typography color="text.secondary">Nenhum evento próximo.</Typography> : null}
            </Stack>
          </Card>
        </Stack>
      ) : null}
    </AdminLayout>
  );
}

function MetricCard({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <Card variant="outlined" sx={{ flex: 1, minWidth: 0, p: { xs: 2, sm: 3 }, borderColor: '#d7dee8' }}>
      <Avatar sx={{ bgcolor: '#bfe9fb', color: 'primary.dark', mb: 2 }}>{icon}</Avatar>
      <Typography variant="h4" fontWeight={900}>
        {value}
      </Typography>
      <Typography color="text.secondary" fontWeight={800}>
        {label}
      </Typography>
    </Card>
  );
}
