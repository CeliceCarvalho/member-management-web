import SearchIcon from '@mui/icons-material/Search';
import {
  Alert,
  Avatar,
  Box,
  Card,
  Chip,
  InputAdornment,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from '@mui/material';
import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';

import { AdminLayout } from '../../layouts/AdminLayout';
import { ListPageSkeleton } from '../../components/LoadingSkeletons';
import { getGroup } from '../../services/groups';
import { listMembersPage } from '../../services/members';
import type { Group, Member } from '../../services/types';
import { categoryLabel } from '../../utils/labels';

export function GroupMembersPage() {
  const { groupId } = useParams();
  const navigate = useNavigate();
  const [group, setGroup] = useState<Group | null>(null);
  const [members, setMembers] = useState<Member[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function load() {
      if (!groupId) return;
      try {
        const [loadedGroup, loadedMembers] = await Promise.all([
          getGroup(groupId),
          listMembersPage({ page_size: 200, group_id: groupId, search: search || undefined }),
        ]);
        setGroup(loadedGroup);
        setMembers(loadedMembers.items);
      } catch {
        setError('Não foi possível carregar os membros do grupo.');
      } finally {
        setLoading(false);
      }
    }

    void load();
  }, [groupId, search]);

  return (
    <AdminLayout title={group ? `Membros - ${group.name}` : 'Membros do Grupo'}>
      <Stack spacing={3}>
        <Card variant="outlined" sx={{ p: 2, borderColor: '#d7dee8' }}>
          <TextField
            fullWidth
            placeholder="Buscar membro do grupo..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            InputProps={{ startAdornment: <InputAdornment position="start"><SearchIcon /></InputAdornment> }}
          />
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
                    <TableCell>Nome</TableCell>
                    <TableCell>Categoria</TableCell>
                    <TableCell>Telefone</TableCell>
                    <TableCell>Status</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {members.map((member) => (
                    <TableRow key={member.id} hover sx={{ cursor: 'pointer' }} onClick={() => navigate(`/admin/members/${member.id}`)}>
                      <TableCell><Avatar src={member.photo_url ?? undefined}>{member.name.charAt(0)}</Avatar></TableCell>
                      <TableCell>
                        <Typography fontWeight={800}>{member.name}</Typography>
                        <Typography color="text.secondary">{member.email ?? 'E-mail não informado'}</Typography>
                      </TableCell>
                      <TableCell><Chip label={categoryLabel(member.category)} sx={{ bgcolor: '#deebff', color: 'primary.dark', fontWeight: 800 }} /></TableCell>
                      <TableCell>{member.phone ?? 'Não informado'}</TableCell>
                      <TableCell>{member.status === 'ACTIVE' ? 'Ativo' : 'Inativo'}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Box>
          </Card>
        ) : null}
      </Stack>
    </AdminLayout>
  );
}
