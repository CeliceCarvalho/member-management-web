import EditIcon from '@mui/icons-material/Edit';
import GroupsIcon from '@mui/icons-material/Groups';
import PeopleAltIcon from '@mui/icons-material/PeopleAlt';
import ScheduleIcon from '@mui/icons-material/Schedule';
import {
  Alert,
  Avatar,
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
import { getGroup } from '../../services/groups';
import { listMembers } from '../../services/members';
import { getGroupAttendanceReport, type GroupAttendanceReport } from '../../services/reports';
import type { Group, Member } from '../../services/types';
import { groupTypeLabel } from '../../utils/labels';

export function GroupDetailPage() {
  const { groupId } = useParams();
  const navigate = useNavigate();
  const [group, setGroup] = useState<Group | null>(null);
  const [members, setMembers] = useState<Member[]>([]);
  const [loading, setLoading] = useState(true);
  const [report, setReport] = useState<GroupAttendanceReport | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function load() {
      if (!groupId) return;
      try {
        const [loadedGroup, loadedMembers, loadedReport] = await Promise.all([
          getGroup(groupId),
          listMembers(),
          getGroupAttendanceReport(groupId).catch(() => null),
        ]);
        setGroup(loadedGroup);
        setMembers(loadedMembers);
        setReport(loadedReport);
      } catch {
        setError('Não foi possível carregar o grupo.');
      } finally {
        setLoading(false);
      }
    }

    void load();
  }, [groupId]);

  const groupMembers = useMemo(
    () => members.filter((member) => group?.member_ids.includes(member.id)),
    [group, members],
  );
  const leader = members.find((member) => member.id === group?.leader_id);
  const coLeader = members.find((member) => member.id === group?.co_leader_id);

  return (
    <AdminLayout title="Detalhe do Grupo">
      {loading ? <DetailPageSkeleton /> : null}
      {error ? <Alert severity="error">{error}</Alert> : null}
      {group ? (
        <Stack spacing={3}>
          <Card variant="outlined" sx={{ p: { xs: 2, sm: 3 }, borderColor: '#cfd7e3' }}>
            <Stack direction={{ xs: 'column', md: 'row' }} spacing={3} alignItems={{ md: 'center' }}>
              <Avatar sx={{ width: 80, height: 80, bgcolor: '#ffd978', color: 'primary.dark' }}><GroupsIcon /></Avatar>
              <Stack flex={1} spacing={1}>
                <Stack direction="row" spacing={1.5} flexWrap="wrap" alignItems="center">
                  <Typography variant="h4" color="primary.dark" fontWeight={900}>{group.name}</Typography>
                  <Chip label={groupTypeLabel(group.type)} sx={{ bgcolor: '#deebff', color: 'primary.dark', fontWeight: 800 }} />
                  <Chip label={group.active ? 'Ativo' : 'Inativo'} sx={{ bgcolor: group.active ? '#d8f8e4' : '#f1f3f6', fontWeight: 800 }} />
                </Stack>
                <Typography color="text.secondary">{group.recurring_location ?? 'Local não informado'}</Typography>
              </Stack>
              <Button variant="contained" startIcon={<EditIcon />} onClick={() => navigate(`/admin/groups/${group.id}/edit`)}>
                Editar Grupo
              </Button>
            </Stack>
          </Card>

          <Stack direction={{ xs: 'column', md: 'row' }} spacing={3}>
            <Card variant="outlined" sx={{ flex: 1, minWidth: 0, p: { xs: 2, sm: 3 }, borderColor: '#cfd7e3' }}>
              <Stack direction="row" spacing={1.5} alignItems="center" mb={2}>
                <Avatar sx={{ bgcolor: '#bfe9fb', color: 'primary.dark' }}><ScheduleIcon /></Avatar>
                <Typography variant="h5" fontWeight={900}>Encontro</Typography>
              </Stack>
              <InfoRow label="Dia" value={group.weekday ?? 'Não informado'} />
              <InfoRow label="Horário" value={group.time?.slice(0, 5) ?? 'Não informado'} />
              <InfoRow label="Local" value={group.recurring_location ?? 'Não informado'} />
            </Card>
            <Card variant="outlined" sx={{ flex: 1, minWidth: 0, p: { xs: 2, sm: 3 }, borderColor: '#cfd7e3' }}>
              <Stack direction="row" spacing={1.5} alignItems="center" mb={2}>
                <Avatar sx={{ bgcolor: '#ffd978', color: 'primary.dark' }}><PeopleAltIcon /></Avatar>
                <Typography variant="h5" fontWeight={900}>Liderança</Typography>
              </Stack>
              <InfoRow label="Líder" value={leader?.name ?? 'Não informado'} />
              <InfoRow label="Co-líder" value={coLeader?.name ?? 'Não informado'} />
              <InfoRow label="Membros" value={groupMembers.length.toString()} />
              <InfoRow label="Presença média" value={report ? `${report.attendance_rate}%` : 'Não informado'} />
            </Card>
          </Stack>

          <Card variant="outlined" sx={{ p: { xs: 2, sm: 3 }, borderColor: '#cfd7e3' }}>
            <Stack direction={{ xs: 'column', sm: 'row' }} justifyContent="space-between" spacing={2} mb={2}>
              <Typography variant="h5" fontWeight={900}>Membros do Grupo</Typography>
              <Button variant="outlined" onClick={() => navigate(`/admin/groups/${group.id}/members`)}>Ver membros</Button>
            </Stack>
            <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
              {groupMembers.slice(0, 8).map((member) => (
                <Chip key={member.id} avatar={<Avatar src={member.photo_url ?? undefined}>{member.name.charAt(0)}</Avatar>} label={member.name} />
              ))}
              {!groupMembers.length ? <Typography color="text.secondary">Nenhum membro vinculado.</Typography> : null}
            </Stack>
          </Card>
        </Stack>
      ) : null}
    </AdminLayout>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <Stack direction={{ xs: 'column', sm: 'row' }} justifyContent="space-between" spacing={{ xs: 0.5, sm: 2 }} sx={{ overflowWrap: 'anywhere', bgcolor: '#f1f3f6', borderRadius: 2, p: 2, mb: 1.25 }}>
      <Typography color="text.secondary">{label}</Typography>
      <Typography fontWeight={800}>{value}</Typography>
    </Stack>
  );
}
