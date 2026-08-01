import AddIcon from '@mui/icons-material/Add';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import SearchIcon from '@mui/icons-material/Search';
import {
  Alert,
  Avatar,
  Box,
  Button,
  ButtonGroup,
  Card,
  Chip,
  IconButton,
  InputAdornment,
  Menu,
  MenuItem,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from '@mui/material';
import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';

import { AdminLayout } from '../../layouts/AdminLayout';
import { ListPageSkeleton } from '../../components/LoadingSkeletons';
import { listGroups } from '../../services/groups';
import { deleteMember, listMembersPage } from '../../services/members';
import { getMembersSummary } from '../../services/reports';
import type { MembersSummary } from '../../services/reports';
import type { Group, Member } from '../../services/types';
import { categoryLabel } from '../../utils/labels';

export function MembersDirectoryPage() {
  const navigate = useNavigate();
  const [members, setMembers] = useState<Member[]>([]);
  const [groups, setGroups] = useState<Group[]>([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');
  const [groupId, setGroupId] = useState('all');
  const [page, setPage] = useState(1);
  const [menuAnchor, setMenuAnchor] = useState<HTMLElement | null>(null);
  const [menuMember, setMenuMember] = useState<Member | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [totalMembers, setTotalMembers] = useState(0);
  const [summary, setSummary] = useState<MembersSummary | null>(null);

  useEffect(() => {
    async function load() {
      setLoading(true);
      try {
        const [membersPage, loadedGroups] = await Promise.all([
          listMembersPage({
            page,
            page_size: 8,
            search: search || undefined,
            category: category === 'all' ? undefined : category,
            group_id: groupId === 'all' ? undefined : groupId,
          }),
          listGroups(),
        ]);
        setMembers(membersPage.items);
        setTotalMembers(membersPage.total);
        setGroups(loadedGroups);

        try {
          setSummary(await getMembersSummary());
        } catch {
          setSummary(null);
        }
      } catch {
        setError('Não foi possível carregar o diretório.');
      } finally {
        setLoading(false);
      }
    }

    void load();
  }, [category, groupId, page, search]);

  const groupById = useMemo(
    () => new Map(groups.map((group) => [group.id, group.name])),
    [groups],
  );

  useEffect(() => {
    setPage(1);
  }, [category, groupId, search]);

  const pageSize = 8;
  const totalPages = Math.max(1, Math.ceil(totalMembers / pageSize));

  async function handleDeleteMember(member: Member) {
    if (!window.confirm(`Remover ${member.name}?`)) {
      return;
    }

    await deleteMember(member.id);
    setMembers((current) => current.filter((item) => item.id !== member.id));
  }

  return (
    <AdminLayout title="Diretório de Membros">
      <Stack spacing={3}>
        <Card variant="outlined" sx={{ p: 2, borderColor: '#d7dee8' }}>
          <Stack direction={{ xs: 'column', lg: 'row' }} spacing={2}>
            <TextField
              fullWidth
              placeholder="Buscar por nome ou e-mail..."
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
            <TextField select label="Categoria" value={category} onChange={(event) => setCategory(event.target.value)} sx={{ minWidth: 180 }}>
              <MenuItem value="all">Todas</MenuItem>
              <MenuItem value="PASTOR">Pastor</MenuItem>
              <MenuItem value="MEMBER">Membro</MenuItem>
              <MenuItem value="VISITOR">Visitante</MenuItem>
              <MenuItem value="DEACON">Diácono</MenuItem>
              <MenuItem value="CONGREGANT">Congregado</MenuItem>
            </TextField>
            <TextField select label="Grupo/Ministério" value={groupId} onChange={(event) => setGroupId(event.target.value)} sx={{ minWidth: 220 }}>
              <MenuItem value="all">Todos</MenuItem>
              {groups.map((group) => (
                <MenuItem key={group.id} value={group.id}>
                  {group.name}
                </MenuItem>
              ))}
            </TextField>
            <Button
              variant="contained"
              size="large"
              startIcon={<AddIcon />}
              onClick={() => navigate('/admin/members/new')}
              sx={{ minWidth: 230 }}
            >
              Adicionar Membro
            </Button>
          </Stack>
        </Card>

        {loading ? <ListPageSkeleton /> : null}

        {error ? <Alert severity="error">{error}</Alert> : null}

        {!loading && !error ? (
          <Card variant="outlined" sx={{ overflow: 'hidden', borderColor: '#d7dee8' }}>
            <Box sx={{ overflowX: 'auto' }}>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Foto</TableCell>
                    <TableCell>Nome Completo</TableCell>
                    <TableCell>Categoria</TableCell>
                    <TableCell>Grupo</TableCell>
                    <TableCell>Telefone</TableCell>
                    <TableCell>Presença</TableCell>
                    <TableCell />
                  </TableRow>
                </TableHead>
                <TableBody>
                  {members.map((member) => {
                    const isFrequent = member.presence === 'FREQUENT';
                    const attendanceRate = member.attendance_rate ?? 0;

                    return (
                    <TableRow
                      key={member.id}
                      hover
                      onClick={() => navigate(`/admin/members/${member.id}`)}
                      sx={{ cursor: 'pointer' }}
                    >
                      <TableCell>
                        <Avatar src={member.photo_url ?? undefined}>{member.name.charAt(0)}</Avatar>
                      </TableCell>
                      <TableCell>
                        <Typography fontWeight={800}>{member.name}</Typography>
                        <Typography color="text.secondary">{member.email ?? 'E-mail não informado'}</Typography>
                      </TableCell>
                      <TableCell>
                        <Chip label={categoryLabel(member.category)} size="small" sx={{ bgcolor: member.category === 'VISITOR' ? '#fff4cf' : '#dff3fb', color: 'primary.dark', fontWeight: 800 }} />
                      </TableCell>
                      <TableCell>{member.group_ids.map((id) => groupById.get(id)).filter(Boolean).join(', ') || 'Nenhum'}</TableCell>
                      <TableCell>{member.phone ?? 'Não informado'}</TableCell>
                      <TableCell>
                        <Typography
                          color={member.presence === 'FREQUENT' ? 'primary.dark' : 'error.main'}
                          fontWeight={700}
                        >
                          {isFrequent ? '• Frequente' : '• Ausente'} ({attendanceRate}%)
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <IconButton
                          onClick={(event) => {
                            event.stopPropagation();
                            setMenuAnchor(event.currentTarget);
                            setMenuMember(member);
                          }}
                        >
                          <MoreVertIcon />
                        </IconButton>
                      </TableCell>
                    </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </Box>
            <Stack direction={{ xs: 'column', sm: 'row' }} justifyContent="space-between" alignItems={{ xs: 'stretch', sm: 'center' }} p={2}>
              <Typography color="text.secondary">
                Mostrando {members.length} de {totalMembers} membros
              </Typography>
              <ButtonGroup>
                {Array.from({ length: Math.min(totalPages, 5) }, (_, index) => index + 1).map((pageNumber) => (
                  <Button
                    key={pageNumber}
                    variant={page === pageNumber ? 'contained' : 'outlined'}
                    onClick={() => setPage(pageNumber)}
                  >
                    {pageNumber}
                  </Button>
                ))}
              </ButtonGroup>
            </Stack>
          </Card>
        ) : null}

        <Menu
          anchorEl={menuAnchor}
          open={Boolean(menuAnchor)}
          onClose={() => {
            setMenuAnchor(null);
            setMenuMember(null);
          }}
        >
          <MenuItem
            onClick={() => {
              if (menuMember) {
                navigate(`/admin/members/${menuMember.id}`);
              }
              setMenuAnchor(null);
              setMenuMember(null);
            }}
          >
            Ver perfil
          </MenuItem>
          <MenuItem
            onClick={() => {
              setMenuAnchor(null);
              if (menuMember) {
                navigate(`/admin/members/${menuMember.id}/edit`);
              }
              setMenuMember(null);
            }}
          >
            Editar membro
          </MenuItem>
          <MenuItem
            sx={{ color: 'error.main' }}
            onClick={async () => {
              if (menuMember) {
                await handleDeleteMember(menuMember);
              }
              setMenuAnchor(null);
              setMenuMember(null);
            }}
          >
            Remover membro
          </MenuItem>
        </Menu>

        <Stack direction={{ xs: 'column', md: 'row' }} spacing={3}>
          <MetricCard value={(summary?.total_active_members ?? 0).toLocaleString('pt-BR')} label="Total de Membros Ativos" />
          <MetricCard value={`+${summary?.new_visitors_this_month ?? 0}`} label="Novos Visitantes este Mês" />
          <MetricCard value={`${summary?.weekly_average_attendance_rate ?? 0}%`} label="Média de Presença Semanal" />
        </Stack>
      </Stack>
    </AdminLayout>
  );
}

function MetricCard({ label, value }: { label: string; value: string }) {
  return (
    <Card variant="outlined" sx={{ flex: 1, p: 3, borderColor: '#d7dee8' }}>
      <Typography variant="h4" fontWeight={900}>
        {value}
      </Typography>
      <Typography color="text.secondary" fontWeight={700} mt={1}>
        {label}
      </Typography>
    </Card>
  );
}
