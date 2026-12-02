import { Alert, Avatar, Button, Card, MenuItem, Stack, TextField, Typography } from '@mui/material';
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth';
import PlaceIcon from '@mui/icons-material/Place';
import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';

import { AdminLayout } from '../../layouts/AdminLayout';
import { FormPageSkeleton } from '../../components/LoadingSkeletons';
import { getEvent, updateEvent } from '../../services/events';
import { listGroups } from '../../services/groups';
import type { Group } from '../../services/types';

export function EditEventPage() {
  const { eventId } = useParams();
  const navigate = useNavigate();
  const [groups, setGroups] = useState<Group[]>([]);
  const [name, setName] = useState('');
  const [date, setDate] = useState('');
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');
  const [location, setLocation] = useState('');
  const [status, setStatus] = useState('SCHEDULED');
  const [groupId, setGroupId] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [initialValues, setInitialValues] = useState<string | null>(null);

  useEffect(() => {
    async function load() {
      setInitialValues(null);
      setLoading(true);
      if (!eventId) return;
      try {
        const [event, loadedGroups] = await Promise.all([getEvent(eventId), listGroups()]);
        setName(event.name);
        setDate(event.date);
        setStartTime(event.start_time.slice(0, 5));
        setEndTime(event.end_time?.slice(0, 5) ?? '');
        setLocation(event.location ?? '');
        setStatus(event.status);
        setGroupId(event.group_ids[0] ?? '');
        setGroups(loadedGroups);
        setInitialValues(JSON.stringify([event.name, event.date, event.start_time.slice(0, 5), event.end_time?.slice(0, 5) ?? '', event.location ?? '', event.status, event.group_ids[0] ?? '']));
      } catch {
        setError('Não foi possível carregar o evento.');
      } finally {
        setLoading(false);
      }
    }

    void load();
  }, [eventId]);

  const hasChanges = initialValues !== null && (JSON.stringify([name, date, startTime, endTime, location, status, groupId]) !== initialValues);

  async function handleSave() {
    if (loading || saving || !hasChanges) return;
    if (!eventId || !name || !date || !startTime) {
      setError('Preencha nome, data e horário inicial.');
      return;
    }

    setSaving(true);
    setError(null);
    try {
      await updateEvent(eventId, {
        name,
        date,
        start_time: startTime,
        end_time: endTime || null,
        location: location || null,
        status,
        group_ids: groupId ? [groupId] : [],
      });
      navigate(`/admin/events/${eventId}`);
    } catch {
      setError('Não foi possível salvar o evento.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <AdminLayout title="Editar Evento" backTo={eventId ? `/admin/events/${eventId}` : '/admin/events'}>
      <Stack spacing={3} maxWidth={920}>
        {loading ? <FormPageSkeleton /> : null}
        {error ? <Alert severity="error">{error}</Alert> : null}
        {!loading ? <FormSection title="Informações do Evento" icon={<CalendarMonthIcon />}>
          <Stack spacing={2}>
            <TextField label="Nome do Evento" value={name} onChange={(event) => setName(event.target.value)} fullWidth />
            <Stack direction={{ xs: 'column', md: 'row' }} spacing={2}>
              <TextField label="Data" type="date" value={date} onChange={(event) => setDate(event.target.value)} fullWidth InputLabelProps={{ shrink: true }} />
              <TextField label="Início" type="time" value={startTime} onChange={(event) => setStartTime(event.target.value)} fullWidth InputLabelProps={{ shrink: true }} />
              <TextField label="Fim" type="time" value={endTime} onChange={(event) => setEndTime(event.target.value)} fullWidth InputLabelProps={{ shrink: true }} />
            </Stack>
          </Stack>
        </FormSection> : null}
        {!loading ? <FormSection title="Grupo e Local" icon={<PlaceIcon />}>
          <Stack direction={{ xs: 'column', md: 'row' }} spacing={2}>
            <TextField select label="Status" value={status} onChange={(event) => setStatus(event.target.value)} fullWidth>
              <MenuItem value="SCHEDULED">Agendado</MenuItem>
              <MenuItem value="IN_PROGRESS">Em Andamento</MenuItem>
              <MenuItem value="COMPLETED">Concluído</MenuItem>
              <MenuItem value="CANCELLED">Cancelado</MenuItem>
            </TextField>
            <TextField select label="Grupo/Ministério" value={groupId} onChange={(event) => setGroupId(event.target.value)} fullWidth>
              <MenuItem value="">Nenhum</MenuItem>
              {groups.map((group) => <MenuItem key={group.id} value={group.id}>{group.name}</MenuItem>)}
            </TextField>
            <TextField label="Local" value={location} onChange={(event) => setLocation(event.target.value)} fullWidth />
          </Stack>
        </FormSection> : null}
        {!loading ? <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} justifyContent="flex-end">
          <Button variant="outlined" size="large" onClick={() => navigate(eventId ? `/admin/events/${eventId}` : '/admin/events')}>Cancelar</Button>
          <Button variant="contained" size="large" disabled={saving || !hasChanges} onClick={handleSave}>{saving ? 'Salvando...' : 'Salvar Evento'}</Button>
        </Stack> : null}
      </Stack>
    </AdminLayout>
  );
}

function FormSection({ children, icon, title }: { children: React.ReactNode; icon: React.ReactNode; title: string }) {
  return (
    <Card variant="outlined" sx={{ p: { xs: 2, sm: 3 }, borderColor: '#d7dee8' }}>
      <Stack direction="row" spacing={1.5} alignItems="center" mb={3}>
        <Avatar sx={{ bgcolor: '#bfe9fb', color: 'primary.dark' }}>{icon}</Avatar>
        <Typography variant="h5" fontWeight={900}>{title}</Typography>
      </Stack>
      {children}
    </Card>
  );
}
