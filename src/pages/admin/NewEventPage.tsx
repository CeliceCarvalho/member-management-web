import CalendarMonthIcon from '@mui/icons-material/CalendarMonth';
import GroupsIcon from '@mui/icons-material/Groups';
import PlaceIcon from '@mui/icons-material/Place';
import {
  Alert,
  Avatar,
  Button,
  Card,
  MenuItem,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

import { AdminLayout } from '../../layouts/AdminLayout';
import { createEvent } from '../../services/events';
import { listGroups } from '../../services/groups';
import type { Group } from '../../services/types';

export function NewEventPage() {
  const navigate = useNavigate();
  const [groups, setGroups] = useState<Group[]>([]);
  const [name, setName] = useState('');
  const [date, setDate] = useState('');
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');
  const [location, setLocation] = useState('');
  const [groupId, setGroupId] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    listGroups().then(setGroups).catch(() => setGroups([]));
  }, []);

  async function handleSave() {
    if (!name || !date || !startTime) {
      setError('Preencha nome, data e horário inicial.');
      return;
    }

    setSaving(true);
    setError(null);

    try {
      await createEvent({
        name,
        date,
        start_time: startTime,
        end_time: endTime || null,
        location: location || null,
        status: 'SCHEDULED',
        recurring: false,
        weekdays: [],
        group_ids: groupId ? [groupId] : [],
        attendance_member_ids: [],
      });
      navigate('/admin/events');
    } catch {
      setError('Não foi possível salvar o evento.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <AdminLayout title="Novo Evento" backTo="/admin/events">
      <Stack spacing={3} maxWidth={920}>
        {error ? <Alert severity="error">{error}</Alert> : null}

        <FormSection title="Informações do Evento" icon={<CalendarMonthIcon />}>
          <Stack spacing={2}>
            <TextField label="Nome do Evento" value={name} onChange={(event) => setName(event.target.value)} fullWidth />
            <Stack direction={{ xs: 'column', md: 'row' }} spacing={2}>
              <TextField label="Data" type="date" value={date} onChange={(event) => setDate(event.target.value)} fullWidth InputLabelProps={{ shrink: true }} />
              <TextField label="Início" type="time" value={startTime} onChange={(event) => setStartTime(event.target.value)} fullWidth InputLabelProps={{ shrink: true }} />
              <TextField label="Fim" type="time" value={endTime} onChange={(event) => setEndTime(event.target.value)} fullWidth InputLabelProps={{ shrink: true }} />
            </Stack>
          </Stack>
        </FormSection>

        <FormSection title="Grupo e Local" icon={<PlaceIcon />}>
          <Stack direction={{ xs: 'column', md: 'row' }} spacing={2}>
            <TextField select label="Grupo/Ministério" value={groupId} onChange={(event) => setGroupId(event.target.value)} fullWidth>
              <MenuItem value="">Nenhum</MenuItem>
              {groups.map((group) => (
                <MenuItem key={group.id} value={group.id}>
                  {group.name}
                </MenuItem>
              ))}
            </TextField>
            <TextField label="Local" value={location} onChange={(event) => setLocation(event.target.value)} fullWidth />
          </Stack>
        </FormSection>

        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} justifyContent="flex-end">
          <Button variant="outlined" size="large" onClick={() => navigate('/admin/events')}>
            Cancelar
          </Button>
          <Button variant="contained" size="large" disabled={saving} onClick={handleSave}>
            {saving ? 'Salvando...' : 'Salvar Evento'}
          </Button>
        </Stack>
      </Stack>
    </AdminLayout>
  );
}

function FormSection({ children, icon, title }: { children: React.ReactNode; icon: React.ReactNode; title: string }) {
  return (
    <Card variant="outlined" sx={{ p: { xs: 2, sm: 3 }, borderColor: '#d7dee8' }}>
      <Stack direction="row" spacing={1.5} alignItems="center" mb={3}>
        <Avatar sx={{ bgcolor: '#bfe9fb', color: 'primary.dark' }}>{icon}</Avatar>
        <Typography variant="h5" fontWeight={900}>
          {title}
        </Typography>
      </Stack>
      {children}
    </Card>
  );
}
