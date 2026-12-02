import DoneAllIcon from '@mui/icons-material/DoneAll';
import SaveIcon from '@mui/icons-material/Save';
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  FormControl,
  InputLabel,
  List,
  MenuItem,
  Select,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';

import { EventSummaryCard } from '../components/EventSummaryCard';
import { MemberAttendanceItem } from '../components/MemberAttendanceItem';
import { PageShell } from '../components/PageShell';
import { getEvent, saveEventAttendance } from '../services/events';
import { listGroups } from '../services/groups';
import { listMembers } from '../services/members';
import type { Event, Group, Member } from '../services/types';

const ALL_GROUPS = 'all';

export function AttendancePage() {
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

  useEffect(() => {
    async function loadPage() {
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
        setError('Não foi possível carregar a frequência.');
      } finally {
        setLoading(false);
      }
    }

    void loadPage();
  }, [eventId]);

  const filteredMembers = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();

    return members.filter((member) => {
      const matchesGroup =
        selectedGroupId === ALL_GROUPS || member.group_ids.includes(selectedGroupId);
      const matchesSearch =
        !normalizedSearch ||
        member.name.toLowerCase().includes(normalizedSearch) ||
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
    setSelectedMemberIds((current) => {
      const next = new Set(current);
      filteredMembers.forEach((member) => next.add(member.id));
      return next;
    });
  }

  async function saveAttendance() {
    if (!eventId) {
      return;
    }

    setSaving(true);
    setError(null);

    try {
      await saveEventAttendance(eventId, Array.from(selectedMemberIds));
      navigate(`/attendance/${eventId}/success`, {
        state: {
          count: selectedMemberIds.size,
          eventName: event?.name,
        },
      });
    } catch {
      setError('Não foi possível salvar a frequência.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <PageShell title="Registrar presença">
      {loading ? (
        <Stack direction="row" gap={1.5} alignItems="center">
          <CircularProgress size={24} />
          <Typography color="text.secondary">Carregando lista...</Typography>
        </Stack>
      ) : null}

      {!loading && error ? <Alert severity="error">{error}</Alert> : null}

      {!loading && event ? (
        <Stack spacing={3} pb={{ xs: 10, sm: 0 }}>
          <EventSummaryCard event={event} />

          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
            <FormControl fullWidth>
              <InputLabel id="group-filter-label">Grupo</InputLabel>
              <Select
                labelId="group-filter-label"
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
              label="Buscar pessoa"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </Stack>

          <Stack direction={{ xs: 'column', sm: 'row' }} justifyContent="space-between" alignItems={{ xs: 'stretch', sm: 'center' }} gap={2}>
            <Box>
              <Typography fontWeight={800} textTransform="uppercase" color="text.secondary">
                Pessoas pendentes ({pendingMembers.length})
              </Typography>
              <Typography color="primary.dark" fontWeight={700} fontSize={14}>
                {selectedMemberIds.size} selecionadas
              </Typography>
            </Box>
            <Button startIcon={<DoneAllIcon />} sx={{ whiteSpace: 'nowrap', flexShrink: 0 }} onClick={selectAllFiltered}>
              Selecionar todos
            </Button>
          </Stack>

          {pendingMembers.length ? (
            <List disablePadding>
              {pendingMembers.map((member) => (
                <MemberAttendanceItem
                  key={member.id}
                  member={member}
                  checked={selectedMemberIds.has(member.id)}
                  onChange={(checked) => setMemberPresence(member.id, checked)}
                />
              ))}
            </List>
          ) : (
            <Alert severity="info">Nenhuma pessoa pendente com os filtros atuais.</Alert>
          )}

          <Box>
            <Typography
              fontWeight={800}
              textTransform="uppercase"
              color="text.secondary"
              sx={{ mb: 2 }}
            >
              Já registradas ({registeredMembers.length})
            </Typography>

            {registeredMembers.length ? (
              <List disablePadding>
                {registeredMembers.map((member) => (
                  <MemberAttendanceItem
                    key={member.id}
                    member={member}
                    checked={selectedMemberIds.has(member.id)}
                    onChange={(checked) => setMemberPresence(member.id, checked)}
                  />
                ))}
              </List>
            ) : (
              <Alert severity="info">Nenhuma pessoa registrada com os filtros atuais.</Alert>
            )}
          </Box>

          <Box
            sx={{
              position: { xs: 'fixed', sm: 'static' },
              left: 0,
              right: 0,
              bottom: 0,
              p: { xs: 2, sm: 0 },
              pb: { xs: 'max(16px, env(safe-area-inset-bottom))', sm: 0 },
              bgcolor: { xs: 'background.default', sm: 'transparent' },
              borderTop: { xs: '1px solid #deebff', sm: 'none' },
            }}
          >
            <Button
              fullWidth
              variant="contained"
              size="large"
              startIcon={<SaveIcon />}
              onClick={saveAttendance}
              disabled={saving}
              sx={{ minHeight: 60 }}
            >
              {saving ? 'Salvando...' : 'Salvar frequência'}
            </Button>
          </Box>
        </Stack>
      ) : null}
    </PageShell>
  );
}
