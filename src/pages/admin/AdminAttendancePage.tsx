import DoneAllIcon from '@mui/icons-material/DoneAll';
import SearchIcon from '@mui/icons-material/Search';
import {
  Alert,
  Avatar,
  Box,
  Button,
  Card,
  Chip,
  FormControl,
  InputAdornment,
  InputLabel,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  MenuItem,
  Select,
  Stack,
  Switch,
  TextField,
  Typography,
} from '@mui/material';
import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';

import { AdminLayout } from '../../layouts/AdminLayout';
import { DetailPageSkeleton } from '../../components/LoadingSkeletons';
import { getEvent, saveEventAttendance } from '../../services/events';
import { listGroups } from '../../services/groups';
import { listMembers } from '../../services/members';
import type { Event, Group, Member } from '../../services/types';
import { formatTimeRange } from '../../utils/date';
import { categoryLabel } from '../../utils/labels';

const ALL_GROUPS = 'all';

export function AdminAttendancePage() {
  const { eventId } = useParams();
  const navigate = useNavigate();
  const [event, setEvent] = useState<Event | null>(null);
  const [groups, setGroups] = useState<Group[]>([]);
  const [members, setMembers] = useState<Member[]>([]);
  const [selectedMemberIds, setSelectedMemberIds] = useState<Set<string>>(new Set());
  const [selectedGroupId, setSelectedGroupId] = useState(ALL_GROUPS);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    async function load() {
      if (!eventId) {
        setError('Evento inválido.');
        setLoading(false);
        return;
      }

      try {
        const [loadedEvent, loadedGroups, loadedMembers] = await Promise.all([
          getEvent(eventId),
          listGroups(),
          listMembers(),
        ]);

        setEvent(loadedEvent);
        setGroups(loadedGroups.filter((group) => group.active));
        setMembers(loadedMembers.filter((member) => member.status.toUpperCase() === 'ACTIVE'));
        setSelectedMemberIds(new Set(loadedEvent.attendance_member_ids));
      } catch {
        setError('Não foi possível carregar a presença.');
      } finally {
        setLoading(false);
      }
    }

    void load();
  }, [eventId]);

  const filteredMembers = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();

    return members.filter((member) => {
      const matchesGroup =
        selectedGroupId === ALL_GROUPS || member.group_ids.includes(selectedGroupId);
      const matchesSearch =
        !normalizedSearch ||
        member.name.toLowerCase().includes(normalizedSearch) ||
        member.email?.toLowerCase().includes(normalizedSearch) ||
        member.category.toLowerCase().includes(normalizedSearch);

      return matchesGroup && matchesSearch;
    });
  }, [members, search, selectedGroupId]);

  const pendingMembers = useMemo(
    () => filteredMembers.filter((member) => !selectedMemberIds.has(member.id)),
    [filteredMembers, selectedMemberIds],
  );

  const registeredMembers = useMemo(
    () => filteredMembers.filter((member) => selectedMemberIds.has(member.id)),
    [filteredMembers, selectedMemberIds],
  );

  function setMemberPresence(memberId: string, checked: boolean) {
    setSuccess(false);
    setSelectedMemberIds((current) => {
      const next = new Set(current);
      if (checked) {
        next.add(memberId);
      } else {
        next.delete(memberId);
      }
      return next;
    });
  }

  function selectAllFiltered() {
    setSuccess(false);
    setSelectedMemberIds((current) => {
      const next = new Set(current);
      filteredMembers.forEach((member) => next.add(member.id));
      return next;
    });
  }

  async function handleSave() {
    if (!eventId) {
      return;
    }

    setSaving(true);
    setSuccess(false);
    setError(null);

    try {
      const updatedEvent = await saveEventAttendance(eventId, Array.from(selectedMemberIds));
      setEvent(updatedEvent);
      setSelectedMemberIds(new Set(updatedEvent.attendance_member_ids));
      setSuccess(true);
    } catch {
      setError('Não foi possível salvar a presença.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <AdminLayout title="Registrar Presença" backTo={eventId ? `/admin/events/${eventId}` : '/admin/events'}>
      {loading ? <DetailPageSkeleton /> : null}

      {!loading && error ? <Alert severity="error" sx={{ mb: 3 }}>{error}</Alert> : null}
      {success ? <Alert severity="success" sx={{ mb: 3 }}>Presença salva com sucesso.</Alert> : null}

      {!loading && event ? (
        <Stack spacing={3}>
          <Card variant="outlined" sx={{ p: 3, borderColor: '#cfd7e3' }}>
            <Stack direction={{ xs: 'column', md: 'row' }} spacing={3} alignItems={{ md: 'center' }}>
              <Box sx={{ width: 76, height: 82, borderRadius: 2, bgcolor: '#deebff', display: 'grid', placeItems: 'center', flexShrink: 0 }}>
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
                <Stack direction="row" spacing={1.5} alignItems="center" flexWrap="wrap">
                  <Typography variant="h4" color="primary.dark" fontWeight={900}>
                    {event.name}
                  </Typography>
                  <Chip label={event.status === 'IN_PROGRESS' ? 'Em andamento' : 'Evento'} sx={{ bgcolor: '#deebff', color: 'primary.dark', fontWeight: 800 }} />
                </Stack>
                <Typography color="text.secondary" fontWeight={700} mt={0.5}>
                  {formatTimeRange(event.start_time, event.end_time)} • {event.location ?? 'Local não informado'}
                </Typography>
              </Box>
              <Box textAlign={{ xs: 'left', md: 'right' }}>
                <Typography variant="h4" color="primary.dark" fontWeight={900}>
                  {selectedMemberIds.size}
                </Typography>
                <Typography color="text.secondary" fontWeight={700}>
                  presenças
                </Typography>
              </Box>
            </Stack>
          </Card>

          <Card variant="outlined" sx={{ p: 2, borderColor: '#d7dee8' }}>
            <Stack direction={{ xs: 'column', md: 'row' }} spacing={2}>
              <FormControl sx={{ minWidth: { md: 240 } }}>
                <InputLabel id="admin-attendance-group">Grupo</InputLabel>
                <Select
                  labelId="admin-attendance-group"
                  label="Grupo"
                  value={selectedGroupId}
                  onChange={(event) => setSelectedGroupId(event.target.value)}
                >
                  <MenuItem value={ALL_GROUPS}>Todos os grupos</MenuItem>
                  {groups.map((group) => (
                    <MenuItem key={group.id} value={group.id}>
                      {group.name}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
              <TextField
                fullWidth
                placeholder="Buscar pessoa..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon />
                    </InputAdornment>
                  ),
                }}
              />
              <Button variant="outlined" startIcon={<DoneAllIcon />} onClick={selectAllFiltered}>
                Selecionar todos
              </Button>
              <Button variant="contained" disabled={saving} onClick={handleSave}>
                {saving ? 'Salvando...' : 'Salvar Presença'}
              </Button>
            </Stack>
          </Card>

          <Stack direction={{ xs: 'column', lg: 'row' }} spacing={3} alignItems="flex-start">
            <AttendanceSection
              title={`Não registradas (${pendingMembers.length})`}
              emptyText="Nenhuma pessoa pendente com os filtros atuais."
              members={pendingMembers}
              selectedMemberIds={selectedMemberIds}
              onChange={setMemberPresence}
            />
            <AttendanceSection
              title={`Já registradas (${registeredMembers.length})`}
              emptyText="Nenhuma pessoa registrada com os filtros atuais."
              members={registeredMembers}
              selectedMemberIds={selectedMemberIds}
              onChange={setMemberPresence}
            />
          </Stack>

          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} justifyContent="flex-end">
            <Button variant="outlined" size="large" onClick={() => navigate(`/admin/events/${event.id}`)}>
              Voltar ao Evento
            </Button>
            <Button variant="contained" size="large" disabled={saving} onClick={handleSave}>
              {saving ? 'Salvando...' : 'Salvar Presença'}
            </Button>
          </Stack>
        </Stack>
      ) : null}
    </AdminLayout>
  );
}

function AttendanceSection({
  emptyText,
  members,
  onChange,
  selectedMemberIds,
  title,
}: {
  emptyText: string;
  members: Member[];
  onChange: (memberId: string, checked: boolean) => void;
  selectedMemberIds: Set<string>;
  title: string;
}) {
  return (
    <Card variant="outlined" sx={{ flex: 1, width: '100%', p: 2.5, borderColor: '#cfd7e3' }}>
      <Typography variant="h5" fontWeight={900} mb={2}>
        {title}
      </Typography>
      {members.length ? (
        <List disablePadding>
          {members.map((member) => (
            <ListItem
              key={member.id}
              secondaryAction={
                <Switch
                  edge="end"
                  checked={selectedMemberIds.has(member.id)}
                  onChange={(event) => onChange(member.id, event.target.checked)}
                  color="primary"
                />
              }
              sx={{ px: 0, py: 1.25, borderBottom: '1px solid #eef2f7' }}
            >
              <ListItemAvatar>
                <Avatar src={member.photo_url ?? undefined}>{member.name.charAt(0)}</Avatar>
              </ListItemAvatar>
              <ListItemText
                primary={member.name}
                secondary={categoryLabel(member.category)}
                primaryTypographyProps={{ fontWeight: 800 }}
                secondaryTypographyProps={{ color: 'text.secondary', fontWeight: 700 }}
                sx={{ pr: 7 }}
              />
            </ListItem>
          ))}
        </List>
      ) : (
        <Alert severity="info">{emptyText}</Alert>
      )}
    </Card>
  );
}
