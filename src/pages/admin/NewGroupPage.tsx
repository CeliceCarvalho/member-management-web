import BadgeOutlinedIcon from '@mui/icons-material/BadgeOutlined';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import SearchIcon from '@mui/icons-material/Search';
import SettingsOutlinedIcon from '@mui/icons-material/SettingsOutlined';
import {
  Avatar,
  Button,
  Card,
  InputAdornment,
  MenuItem,
  Stack,
  TextField,
  Typography,
  Autocomplete,
  Alert,
} from '@mui/material';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

import { AdminLayout } from '../../layouts/AdminLayout';
import { createGroup } from '../../services/groups';
import { listMembers } from '../../services/members';
import type { Member } from '../../services/types';

export function NewGroupPage() {
  const navigate = useNavigate();
  const [members, setMembers] = useState<Member[]>([]);
  const [name, setName] = useState('');
  const [type, setType] = useState('CELL');
  const [weekday, setWeekday] = useState('Segunda-feira');
  const [time, setTime] = useState('');
  const [location, setLocation] = useState('');
  const [leader, setLeader] = useState<Member | null>(null);
  const [coLeader, setCoLeader] = useState<Member | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    listMembers().then(setMembers).catch(() => setMembers([]));
  }, []);

  async function handleSave() {
    if (!name) {
      setError('Preencha o nome do grupo.');
      return;
    }

    setSaving(true);
    setError(null);

    try {
      await createGroup({
        name,
        type,
        weekday,
        time: time || null,
        recurring_location: location || null,
        leader_id: leader?.id ?? null,
        co_leader_id: coLeader?.id ?? null,
        member_ids: [],
      });
      navigate('/admin/groups');
    } catch {
      setError('Não foi possível salvar o grupo.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <AdminLayout title="Novo Grupo" backTo="/admin/groups">
      <Stack spacing={1} mb={3}>
        <Typography color="text.secondary" fontWeight={600}>
          Cadastre um novo grupo, ministério ou célula para gestão da comunidade.
        </Typography>
      </Stack>

      {error ? <Alert severity="error" sx={{ mb: 3 }}>{error}</Alert> : null}

      <Stack spacing={3} maxWidth={920}>
          <FormSection title="Informações do Grupo" icon={<InfoOutlinedIcon />}>
            <Stack direction={{ xs: 'column', md: 'row' }} spacing={2}>
              <TextField label="Nome do Grupo" placeholder="Ex: Ministério de Louvor" value={name} onChange={(event) => setName(event.target.value)} fullWidth />
              <TextField select label="Tipo de Grupo" value={type} onChange={(event) => setType(event.target.value)} fullWidth>
                <MenuItem value="MINISTRY">Ministério</MenuItem>
                <MenuItem value="CELL">Célula</MenuItem>
                <MenuItem value="DEPARTMENT">Departamento</MenuItem>
              </TextField>
            </Stack>
          </FormSection>

          <FormSection title="Liderança e Membros" icon={<BadgeOutlinedIcon />}>
            <Stack direction={{ xs: 'column', md: 'row' }} spacing={2}>
              <Autocomplete
                options={members}
                value={leader}
                onChange={(_, value) => setLeader(value)}
                getOptionLabel={(member) => member.name}
                renderInput={(params) => (
                  <TextField
                    {...params}
                    label="Líder do Grupo"
                    placeholder="Buscar membro..."
                    InputProps={{
                      ...params.InputProps,
                      startAdornment: (
                        <>
                          <InputAdornment position="start">
                            <SearchIcon />
                          </InputAdornment>
                          {params.InputProps.startAdornment}
                        </>
                      ),
                    }}
                  />
                )}
                fullWidth
              />
              <Autocomplete
                options={members}
                value={coLeader}
                onChange={(_, value) => setCoLeader(value)}
                getOptionLabel={(member) => member.name}
                renderInput={(params) => (
                  <TextField
                    {...params}
                    label="Co-líder (Opcional)"
                    placeholder="Buscar membro..."
                    InputProps={{
                      ...params.InputProps,
                      startAdornment: (
                        <>
                          <InputAdornment position="start">
                            <SearchIcon />
                          </InputAdornment>
                          {params.InputProps.startAdornment}
                        </>
                      ),
                    }}
                  />
                )}
                fullWidth
              />
            </Stack>
          </FormSection>

          <FormSection title="Configurações de Encontro" icon={<SettingsOutlinedIcon />}>
            <Stack direction={{ xs: 'column', md: 'row' }} spacing={2}>
              <TextField select label="Dia da Reunião" value={weekday} onChange={(event) => setWeekday(event.target.value)} fullWidth>
                {['Segunda-feira', 'Terça-feira', 'Quarta-feira', 'Quinta-feira', 'Sexta-feira', 'Sábado', 'Domingo'].map((day) => (
                  <MenuItem key={day} value={day}>{day}</MenuItem>
                ))}
              </TextField>
              <TextField label="Horário" type="time" value={time} onChange={(event) => setTime(event.target.value)} fullWidth InputLabelProps={{ shrink: true }} />
              <TextField label="Local" placeholder="Ex: Sala 2 / Casa do Líder" value={location} onChange={(event) => setLocation(event.target.value)} fullWidth />
            </Stack>
          </FormSection>

          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} justifyContent="flex-end">
            <Button variant="outlined" size="large" onClick={() => navigate('/admin/groups')}>
              Cancelar
            </Button>
            <Button variant="contained" size="large" disabled={saving} onClick={handleSave}>
              {saving ? 'Salvando...' : 'Salvar Grupo'}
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
