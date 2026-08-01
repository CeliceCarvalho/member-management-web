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
import { listGroupsPage, updateGroup } from '../../services/groups';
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

  useEffect(() => {
    setLoading(true);
    listGroupsPage({ page_size: 200, search: search || undefined })
      .then((page) => setGroups(page.items))
      .catch(() => setError('Não foi possível carregar os grupos.'))
      .finally(() => setLoading(false));
  }, [search]);

  async function handleDeactivateGroup(group: Group) {
    if (!window.confirm(`Desativar ${group.name}?`)) {
      return;
    }

    const updatedGroup = await updateGroup(group.id, { active: false });
    setGroups((current) => current.map((item) => (item.id === updatedGroup.id ? updatedGroup : item)));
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
                sx={{ p: 2.5, borderColor: '#c7cfd6', cursor: 'pointer' }}
              >
                <Stack direction={{ xs: 'column', md: 'row' }} spacing={2.5} alignItems={{ md: 'center' }}>
                  <Avatar sx={{ width: 64, height: 64, bgcolor: '#ffd978', color: 'primary.dark' }}>
                    <GroupsIcon />
                  </Avatar>

                  <Box flex={1}>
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
            sx={{ color: 'error.main' }}
            onClick={async () => {
              if (menuGroup) {
                await handleDeactivateGroup(menuGroup);
              }
              setMenuAnchor(null);
              setMenuGroup(null);
            }}
          >
            Desativar grupo
          </MenuItem>
        </Menu>
      </Stack>
    </AdminLayout>
  );
}


