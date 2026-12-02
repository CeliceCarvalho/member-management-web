import AddIcon from '@mui/icons-material/Add';
import GroupsIcon from '@mui/icons-material/Groups';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import SearchIcon from '@mui/icons-material/Search';
import {
  Alert,
  Avatar,
  Box,
  Button,
  Card,
  Chip,
  IconButton,
  InputAdornment,
  Menu,
  MenuItem,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

import { AdminLayout } from '../../layouts/AdminLayout';
import { ListPageSkeleton } from '../../components/LoadingSkeletons';
import { ConfirmationDialog } from '../../components/ConfirmationDialog';
import { deleteGroup, listGroupsPage, updateGroup } from '../../services/groups';
import type { Group } from '../../services/types';
import { groupTypeLabel } from '../../utils/labels';

export function GroupsListPage() {
  const navigate = useNavigate();
  const [groups, setGroups] = useState<Group[]>([]);
  const [search, setSearch] = useState('');
  const [menuAnchor, setMenuAnchor] = useState<HTMLElement | null>(null);
  const [menuGroup, setMenuGroup] = useState<Group | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [confirmation, setConfirmation] = useState<{ group: Group; action: 'deactivate' | 'delete' } | null>(null);

  useEffect(() => {
    setLoading(true);
    listGroupsPage({ page_size: 200, search: search || undefined })
      .then((page) => setGroups(page.items))
      .catch(() => setError('Não foi possível carregar os grupos.'))
      .finally(() => setLoading(false));
  }, [search]);

  async function handleDeactivateGroup(group: Group) {
    const updatedGroup = await updateGroup(group.id, { active: false });
    setGroups((current) => current.map((item) => (item.id === updatedGroup.id ? updatedGroup : item)));
  }

  async function handleDeleteGroup(group: Group) {
    await deleteGroup(group.id);
    setGroups((current) => current.filter((item) => item.id !== group.id));
  }

  return (
    <AdminLayout title="Grupos">
      <Stack spacing={3}>
        <Stack direction={{ xs: 'column', md: 'row' }} spacing={2}>
          <TextField
            placeholder="Buscar grupos..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            sx={{ flex: 1 }}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon />
                </InputAdornment>
              ),
            }}
          />
          <Button variant="contained" startIcon={<AddIcon />} onClick={() => navigate('/admin/groups/new')}>
            Novo Grupo
          </Button>
        </Stack>

        {loading ? <ListPageSkeleton /> : null}
        {error ? <Alert severity="error">{error}</Alert> : null}

        {!loading && !error ? (
          <Stack spacing={2}>
            {groups.map((group) => (
              <Card
                key={group.id}
                variant="outlined"
                onClick={() => navigate(`/admin/groups/${group.id}`)}
                sx={{ p: { xs: 2, sm: 2.5 }, position: 'relative', borderColor: '#c7cfd6', cursor: 'pointer' }}
              >
                <Stack direction={{ xs: 'column', md: 'row' }} spacing={2.5} alignItems={{ md: 'center' }}>
                  <Avatar sx={{ width: 64, height: 64, bgcolor: '#ffd978', color: 'primary.dark' }}>
                    <GroupsIcon />
                  </Avatar>

                  <Box flex={1} sx={{ minWidth: 0, pr: { xs: 4, md: 0 }, overflowWrap: 'anywhere' }}>
                    <Typography variant="h5" fontWeight={900}>
                      {group.name}
                    </Typography>
                    <Stack direction="row" spacing={1.5} alignItems="center" flexWrap="wrap" mt={1}>
                      <Chip label={groupTypeLabel(group.type)} sx={{ bgcolor: '#deebff', color: 'primary.dark', fontWeight: 800 }} />
                      <Typography color="text.secondary">{group.member_ids.length} membros</Typography>
                    </Stack>
                  </Box>

                  <Stack spacing={0.5} color="text.secondary" minWidth={180}>
                    <Typography>{group.weekday ?? 'Dia não informado'}</Typography>
                    <Typography>{group.time?.slice(0, 5) ?? 'Horário não informado'}</Typography>
                  </Stack>

                  <Chip label={group.active ? 'Ativo' : 'Inativo'} sx={{ bgcolor: group.active ? '#d8f8e4' : '#f3f4f6', fontWeight: 800 }} />

                  <IconButton
                    aria-label={`Mais opções de ${group.name}`}
                    sx={{ position: { xs: 'absolute', md: 'static' }, top: 12, right: 12 }}
                    onClick={(event) => {
                      event.stopPropagation();
                      setMenuAnchor(event.currentTarget);
                      setMenuGroup(group);
                    }}
                  >
                    <MoreVertIcon />
                  </IconButton>
                </Stack>
              </Card>
            ))}
          </Stack>
        ) : null}

        <Menu
          anchorEl={menuAnchor}
          open={Boolean(menuAnchor)}
          onClose={() => {
            setMenuAnchor(null);
            setMenuGroup(null);
          }}
        >
          <MenuItem
            onClick={() => {
              if (menuGroup) {
                navigate(`/admin/groups/${menuGroup.id}`);
              }
              setMenuAnchor(null);
              setMenuGroup(null);
            }}
          >
            Ver grupo
          </MenuItem>
          <MenuItem
            onClick={() => {
              if (menuGroup) {
                navigate(`/admin/groups/${menuGroup.id}/edit`);
              }
              setMenuAnchor(null);
              setMenuGroup(null);
            }}
          >
            Editar grupo
          </MenuItem>
          <MenuItem
            onClick={() => {
              if (menuGroup) {
                navigate(`/admin/groups/${menuGroup.id}/members`);
              }
              setMenuAnchor(null);
              setMenuGroup(null);
            }}
          >
            Ver membros
          </MenuItem>
          <MenuItem
            disabled={!menuGroup?.active}
            sx={{ color: 'error.main' }}
            onClick={() => {
              if (menuGroup) {
                setConfirmation({ group: menuGroup, action: 'deactivate' });
              }
              setMenuAnchor(null);
              setMenuGroup(null);
            }}
          >
            Desativar grupo
          </MenuItem>
          <MenuItem
            sx={{ color: 'error.main' }}
            onClick={() => {
              if (menuGroup) {
                setConfirmation({ group: menuGroup, action: 'delete' });
              }
              setMenuAnchor(null);
              setMenuGroup(null);
            }}
          >
            Excluir grupo
          </MenuItem>
        </Menu>
        {confirmation ? (
          <ConfirmationDialog
            title={confirmation.action === 'delete' ? 'Excluir grupo' : 'Desativar grupo'}
            description={confirmation.action === 'delete'
              ? `Deseja excluir o grupo "${confirmation.group.name}"? Esta ação não pode ser desfeita.`
              : `Deseja desativar o grupo "${confirmation.group.name}"? Novos eventos recorrentes deixarão de ser gerados.`}
            confirmLabel={confirmation.action === 'delete' ? 'Excluir grupo' : 'Desativar grupo'}
            errorMessage={confirmation.action === 'delete'
              ? 'Não foi possível excluir o grupo. Tente novamente.'
              : 'Não foi possível desativar o grupo. Tente novamente.'}
            onConfirm={() => confirmation.action === 'delete'
              ? handleDeleteGroup(confirmation.group)
              : handleDeactivateGroup(confirmation.group)}
            onClose={() => setConfirmation(null)}
          />
        ) : null}
      </Stack>
    </AdminLayout>
  );
}


