import BadgeOutlinedIcon from '@mui/icons-material/BadgeOutlined';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import SearchIcon from '@mui/icons-material/Search';
import SettingsOutlinedIcon from '@mui/icons-material/SettingsOutlined';
import {
  Alert,
  Autocomplete,
  Avatar,
  Button,
  Card,
  InputAdornment,
  MenuItem,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';

import { AdminLayout } from '../../layouts/AdminLayout';
import { FormPageSkeleton } from '../../components/LoadingSkeletons';
import { getGroup, updateGroup } from '../../services/groups';
import { listMembers } from '../../services/members';
import type { Member } from '../../services/types';

export function EditGroupPage() {
  const { groupId } = useParams();
  const navigate = useNavigate();
  const [members, setMembers] = useState<Member[]>([]);
  const [name, setName] = useState('');
  const [type, setType] = useState('CELL');
  const [weekday, setWeekday] = useState('Segunda-feira');
  const [time, setTime] = useState('');
  const [location, setLocation] = useState('');
  const [leader, setLeader] = useState<Member | null>(null);
  const [coLeader, setCoLeader] = useState<Member | null>(null);
  const [active, setActive] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [initialValues, setInitialValues] = useState<string | null>(null);

  useEffect(() => {
    async function load() {
      setInitialValues(null);
      setLoading(true);
      if (!groupId) return;
      try {
        const [group, loadedMembers] = await Promise.all([getGroup(groupId), listMembers()]);
        setName(group.name);
        setType(group.type);
        setWeekday(group.weekday ?? 'Segunda-feira');
        setTime(group.time?.slice(0, 5) ?? '');
        setLocation(group.recurring_location ?? '');
        setActive(group.active);
        setMembers(loadedMembers);
        setLeader(loadedMembers.find((member) => member.id === group.leader_id) ?? null);
        setCoLeader(loadedMembers.find((member) => member.id === group.co_leader_id) ?? null);
        setInitialValues(JSON.stringify([group.name, group.type, group.weekday ?? 'Segunda-feira', group.time?.slice(0, 5) ?? '', group.recurring_location ?? '', loadedMembers.find((member) => member.id === group.leader_id)?.id ?? null, loadedMembers.find((member) => member.id === group.co_leader_id)?.id ?? null, group.active]));
      } catch {
        setError('Não foi possível carregar o grupo.');
      } finally {
        setLoading(false);
      }
    }

    void load();
  }, [groupId]);

  const hasChanges = initialValues !== null && (JSON.stringify([name, type, weekday, time, location, leader?.id ?? null, coLeader?.id ?? null, active]) !== initialValues);

  async function handleSave() {
    if (loading || saving || !hasChanges) return;
    if (!groupId || !name) {
      setError('Preencha o nome do grupo.');
      return;
    }

    setSaving(true);
    setError(null);
    try {
      await updateGroup(groupId, {
        name,
        type,
        weekday,
        time: time || null,
        recurring_location: location || null,
        leader_id: leader?.id ?? null,
        co_leader_id: coLeader?.id ?? null,
        active,
      });
      navigate(`/admin/groups/${groupId}`);
    } catch {
      setError('Não foi possível salvar o grupo.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <AdminLayout title="Editar Grupo" backTo={groupId ? `/admin/groups/${groupId}` : '/admin/groups'}>
      <Stack spacing={3} maxWidth={920}>
        {loading ? <FormPageSkeleton /> : null}
        {error ? <Alert severity="error">{error}</Alert> : null}
        {!loading ? <FormSection title="Informações do Grupo" icon={<InfoOutlinedIcon />}>
          <Stack direction={{ xs: 'column', md: 'row' }} spacing={2}>
            <TextField label="Nome do Grupo" value={name} onChange={(event) => setName(event.target.value)} fullWidth />
            <TextField select label="Tipo de Grupo" value={type} onChange={(event) => setType(event.target.value)} fullWidth>
              <MenuItem value="MINISTRY">Ministério</MenuItem>
              <MenuItem value="CELL">Célula</MenuItem>
              <MenuItem value="DEPARTMENT">Departamento</MenuItem>
              <MenuItem value="EBD_CLASS">Classe EBD</MenuItem>
            </TextField>
            <TextField select label="Status" value={active ? 'ACTIVE' : 'INACTIVE'} onChange={(event) => setActive(event.target.value === 'ACTIVE')} fullWidth>
              <MenuItem value="ACTIVE">Ativo</MenuItem>
              <MenuItem value="INACTIVE">Inativo</MenuItem>
            </TextField>
          </Stack>
        </FormSection> : null}
        {!loading ? <FormSection title="Liderança" icon={<BadgeOutlinedIcon />}>
          <Stack direction={{ xs: 'column', md: 'row' }} spacing={2}>
            <MemberAutocomplete label="Líder do Grupo" members={members} value={leader} onChange={setLeader} />
            <MemberAutocomplete label="Co-líder (Opcional)" members={members} value={coLeader} onChange={setCoLeader} />
          </Stack>
        </FormSection> : null}
        {!loading ? <FormSection title="Configurações de Encontro" icon={<SettingsOutlinedIcon />}>
          <Stack direction={{ xs: 'column', md: 'row' }} spacing={2}>
            <TextField select label="Dia da Reunião" value={weekday} onChange={(event) => setWeekday(event.target.value)} fullWidth>
              {['Segunda-feira', 'Terça-feira', 'Quarta-feira', 'Quinta-feira', 'Sexta-feira', 'Sábado', 'Domingo'].map((day) => <MenuItem key={day} value={day}>{day}</MenuItem>)}
            </TextField>
            <TextField label="Horário" type="time" value={time} onChange={(event) => setTime(event.target.value)} fullWidth InputLabelProps={{ shrink: true }} />
            <TextField label="Local" value={location} onChange={(event) => setLocation(event.target.value)} fullWidth />
          </Stack>
        </FormSection> : null}
        {!loading ? <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} justifyContent="flex-end">
          <Button variant="outlined" size="large" onClick={() => navigate(groupId ? `/admin/groups/${groupId}` : '/admin/groups')}>Cancelar</Button>
          <Button variant="contained" size="large" disabled={saving || !hasChanges} onClick={handleSave}>{saving ? 'Salvando...' : 'Salvar Grupo'}</Button>
        </Stack> : null}
      </Stack>
    </AdminLayout>
  );
}

function MemberAutocomplete({ label, members, onChange, value }: { label: string; members: Member[]; onChange: (member: Member | null) => void; value: Member | null }) {
  return (
    <Autocomplete
      options={members}
      value={value}
      onChange={(_, nextValue) => onChange(nextValue)}
      getOptionLabel={(member) => member.name}
      renderInput={(params) => (
        <TextField
          {...params}
          label={label}
          placeholder="Buscar membro..."
          InputProps={{
            ...params.InputProps,
            startAdornment: (
              <>
                <InputAdornment position="start"><SearchIcon /></InputAdornment>
                {params.InputProps.startAdornment}
              </>
            ),
          }}
        />
      )}
      fullWidth
    />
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
