import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import EditIcon from '@mui/icons-material/Edit';
import GroupsIcon from '@mui/icons-material/Groups';
import HistoryIcon from '@mui/icons-material/History';
import PersonOutlineIcon from '@mui/icons-material/PersonOutline';
import QueryStatsIcon from '@mui/icons-material/QueryStats';
import {
  Alert,
  Avatar,
  Box,
  Button,
  Card,
  Chip,
  Divider,
  Stack,
  Typography,
} from '@mui/material';
import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';

import { AdminLayout } from '../../layouts/AdminLayout';
import { DetailPageSkeleton } from '../../components/LoadingSkeletons';
import { listGroups } from '../../services/groups';
import { listMembers } from '../../services/members';
import { getMemberAttendanceReport, type MemberAttendanceReport } from '../../services/reports';
import type { Group, Member } from '../../services/types';
import { categoryLabel, statusLabel } from '../../utils/labels';

export function MemberDetailPage() {
  const { memberId } = useParams();
  const navigate = useNavigate();
  const [member, setMember] = useState<Member | null>(null);
  const [groups, setGroups] = useState<Group[]>([]);
  const [loading, setLoading] = useState(true);
  const [report, setReport] = useState<MemberAttendanceReport | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function load() {
      if (!memberId) {
        setLoading(false);
        return;
      }

      try {
        const [loadedMembers, loadedGroups, loadedReport] = await Promise.all([
          listMembers(),
          listGroups(),
          getMemberAttendanceReport(memberId).catch(() => null),
        ]);
        setMember(loadedMembers.find((item) => item.id === memberId) ?? null);
        setGroups(loadedGroups);
        setReport(loadedReport);
      } catch {
        setError('Não foi possível carregar o perfil.');
      } finally {
        setLoading(false);
      }
    }

    void load();
  }, [memberId]);

  const memberGroups = useMemo(
    () => groups.filter((group) => member?.group_ids.includes(group.id)),
    [groups, member],
  );

  return (
    <AdminLayout title="Perfil do Membro">
      {loading ? <DetailPageSkeleton /> : null}

      {error ? <Alert severity="error">{error}</Alert> : null}

      {!loading && !error && !member ? <Alert severity="info">Membro não encontrado.</Alert> : null}

      {member ? (
        <Stack spacing={3}>
          <Card variant="outlined" sx={{ p: 3, borderColor: '#cfd7e3' }}>
            <Stack direction={{ xs: 'column', md: 'row' }} spacing={3} alignItems={{ xs: 'flex-start', md: 'center' }}>
              <Avatar src={member.photo_url ?? undefined} sx={{ width: 132, height: 132, fontSize: 42 }}>
                {member.name.charAt(0)}
              </Avatar>
              <Box flex={1}>
                <Stack direction="row" spacing={1.5} alignItems="center" flexWrap="wrap">
                  <Typography variant="h4" fontWeight={900} color="primary.dark">
                    {member.name}
                  </Typography>
                  <Chip label={`${categoryLabel(member.category)} ${statusLabel(member.status)}`} sx={{ bgcolor: '#bfe9fb', color: 'primary.dark', fontWeight: 800 }} />
                </Stack>
                <Typography color="text.secondary" fontWeight={600}>
                  {memberGroups[0]?.name ?? 'Sem grupo vinculado'}
                </Typography>
                <Stack direction="row" spacing={1.5} mt={2}>
                  <Button variant="contained" startIcon={<EditIcon />} onClick={() => navigate(`/admin/members/${member.id}/edit`)}>
                    Editar Perfil
                  </Button>
                  <Button variant="outlined" color="error" startIcon={<DeleteOutlineIcon />}>
                    Excluir
                  </Button>
                </Stack>
              </Box>
              <Divider orientation="vertical" flexItem sx={{ display: { xs: 'none', md: 'block' } }} />
              <Box>
                <Typography color="text.secondary" fontWeight={800} textTransform="uppercase">
                  Membro desde
                </Typography>
                <Typography variant="h5" color="primary.dark" fontWeight={900}>
                  {new Date(member.registration_date).toLocaleDateString('pt-BR', {
                    day: '2-digit',
                    month: 'short',
                    year: 'numeric',
                  })}
                </Typography>
              </Box>
            </Stack>
          </Card>

          <Stack direction={{ xs: 'column', lg: 'row' }} spacing={3} alignItems="flex-start">
            <Stack spacing={3} flex={1}>
              <CardSection title="Informações Pessoais" icon={<PersonOutlineIcon />}>
                <InfoRow label="CPF" value={member.tax_id} />
                <InfoRow label="Idade" value={`${member.age} anos (${new Date(`${member.birth_date}T00:00:00`).toLocaleDateString('pt-BR')})`} />
                <InfoRow label="Telefone" value={member.phone ?? 'Não informado'} />
                <InfoRow label="Email" value={member.email ?? 'Não informado'} />
              </CardSection>

              <CardSection title="Participação em Grupos" icon={<GroupsIcon />}>
                <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                  {memberGroups.length ? (
                    memberGroups.map((group) => (
                      <Chip key={group.id} label={group.name} sx={{ bgcolor: '#ffd978', color: '#7a5e00', fontWeight: 800 }} />
                    ))
                  ) : (
                    <Typography color="text.secondary">Nenhum grupo vinculado.</Typography>
                  )}
                </Stack>
              </CardSection>
            </Stack>

            <Stack spacing={3} flex={1.4}>
              <CardSection title="Analytics de Frequência" icon={<QueryStatsIcon />} action={report ? `${report.attendance_rate}%` : '0%'}>
                <Box sx={{ height: 260, display: 'flex', alignItems: 'flex-end', justifyContent: 'space-around', color: 'text.secondary' }}>
                  {['JUN', 'JUL', 'AGO', 'SET', 'OUT', 'NOV'].map((month, index) => (
                    <Box key={month} textAlign="center">
                      <Box sx={{ width: 28, height: 48 + index * 22, bgcolor: index === 5 ? 'primary.main' : '#deebff', borderRadius: 2, mb: 1 }} />
                      <Typography fontWeight={800} fontSize={12}>
                        {month}
                      </Typography>
                    </Box>
                  ))}
                </Box>
              </CardSection>

              <CardSection title="Eventos Recentes" icon={<HistoryIcon />}>
                {report ? (
                  <Typography color="text.secondary" fontWeight={700} mb={1}>
                    {report.total_present} presenças em {report.total_events} eventos
                  </Typography>
                ) : null}
                {['Culto de Celebração', 'Vigília da Unidade', 'Reunião de Líderes'].map((eventName, index) => (
                  <Stack key={eventName} direction="row" alignItems="center" spacing={2} py={1.5}>
                    <Avatar sx={{ bgcolor: index === 2 ? '#ffd978' : '#bfe9fb', color: 'primary.dark' }}>
                      {index + 1}
                    </Avatar>
                    <Box flex={1}>
                      <Typography fontWeight={800}>{eventName}</Typography>
                      <Typography color="text.secondary">{12 - index * 3} de Novembro, 2023</Typography>
                    </Box>
                    <Typography color={index === 2 ? 'text.secondary' : 'primary.dark'} fontWeight={800}>
                      {index === 2 ? 'Ausente' : 'Presente'}
                    </Typography>
                  </Stack>
                ))}
              </CardSection>
            </Stack>
          </Stack>
        </Stack>
      ) : null}
    </AdminLayout>
  );
}

function CardSection({
  action,
  children,
  icon,
  title,
}: {
  action?: string;
  children: React.ReactNode;
  icon: React.ReactNode;
  title: string;
}) {
  return (
    <Card variant="outlined" sx={{ p: 3, borderColor: '#cfd7e3' }}>
      <Stack direction="row" justifyContent="space-between" alignItems="center" mb={2}>
        <Stack direction="row" spacing={1.5} alignItems="center">
          <Box color="primary.dark">{icon}</Box>
          <Typography variant="h5" fontWeight={900}>
            {title}
          </Typography>
        </Stack>
        {action ? (
          <Typography variant="h5" fontWeight={900} color="primary.dark">
            {action}
          </Typography>
        ) : null}
      </Stack>
      {children}
    </Card>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <Stack direction="row" justifyContent="space-between" spacing={2} sx={{ bgcolor: '#f1f3f6', borderRadius: 2, p: 2, mb: 1.25 }}>
      <Typography color="text.secondary">{label}</Typography>
      <Typography fontWeight={800}>{value}</Typography>
    </Stack>
  );
}
