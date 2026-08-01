import BadgeOutlinedIcon from '@mui/icons-material/BadgeOutlined';
import ContactPhoneIcon from '@mui/icons-material/ContactPhone';
import PersonAddAltIcon from '@mui/icons-material/PersonAddAlt';
import {
  Alert,
  Avatar,
  Button,
  Card,
  MenuItem,
  Select,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';

import { AdminLayout } from '../../layouts/AdminLayout';
import { listGroups } from '../../services/groups';
import { createMemberWithPhoto } from '../../services/members';
import type { Group } from '../../services/types';

export function NewMemberPage() {
  const navigate = useNavigate();
  const [groups, setGroups] = useState<Group[]>([]);
  const [name, setName] = useState('');
  const [taxId, setTaxId] = useState('');
  const [birthDate, setBirthDate] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [photoPreviewUrl, setPhotoPreviewUrl] = useState('');
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [category, setCategory] = useState('MEMBER');
  const [groupIds, setGroupIds] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const photoInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    listGroups().then(setGroups).catch(() => setGroups([]));
  }, []);

  function handlePhotoChange(file: File | undefined) {
    if (!file) {
      return;
    }

    setPhotoFile(file);
    setPhotoPreviewUrl((current) => {
      if (current) {
        URL.revokeObjectURL(current);
      }
      return URL.createObjectURL(file);
    });
  }

  async function handleSave() {
    if (!name || !taxId || !birthDate || !category) {
      setError('Preencha nome, data de nascimento, CPF e categoria para salvar o membro.');
      return;
    }

    setSaving(true);
    setError(null);

    try {
      await createMemberWithPhoto(
        {
          name,
          tax_id: taxId,
          birth_date: birthDate,
          phone: phone || null,
          email: email || null,
          photo_url: null,
          category,
          group_ids: groupIds,
        },
        photoFile,
      );
      navigate('/admin/members');
    } catch {
      setError('Não foi possível salvar o cadastro.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <AdminLayout title="Novo Membro" backTo="/admin/members">
      <Stack spacing={3} maxWidth={920}>
        {error ? <Alert severity="error">{error}</Alert> : null}

        <FormSection title="Dados do Membro" icon={<PersonAddAltIcon />}>
          <Stack direction={{ xs: 'column', md: 'row' }} spacing={3} alignItems="center">
            <Avatar src={photoPreviewUrl || undefined} sx={{ width: 112, height: 112, fontSize: 38 }}>
              {name.charAt(0) || 'M'}
            </Avatar>
            <input
              ref={photoInputRef}
              hidden
              accept="image/*"
              type="file"
              onChange={(event) => handlePhotoChange(event.target.files?.[0])}
            />
            <Stack spacing={2} flex={1} width="100%">
              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} alignItems={{ sm: 'center' }}>
                <Button variant="outlined" onClick={() => photoInputRef.current?.click()}>
                  Adicionar Foto
                </Button>
                <Typography color="text.secondary">
                  {photoFile?.name ?? 'Nenhum arquivo selecionado'}
                </Typography>
              </Stack>
              <TextField label="Nome Completo" value={name} onChange={(event) => setName(event.target.value)} fullWidth />
            </Stack>
          </Stack>
        </FormSection>

        <FormSection title="Informações Pessoais" icon={<BadgeOutlinedIcon />}>
          <Stack spacing={2}>
            <Stack direction={{ xs: 'column', md: 'row' }} spacing={2}>
              <TextField label="CPF" value={taxId} onChange={(event) => setTaxId(event.target.value)} fullWidth />
              <TextField label="Data de Nascimento" type="date" value={birthDate} onChange={(event) => setBirthDate(event.target.value)} fullWidth InputLabelProps={{ shrink: true }} />
              <TextField select label="Categoria" value={category} onChange={(event) => setCategory(event.target.value)} fullWidth>
                <MenuItem value="MEMBER">Membro</MenuItem>
                <MenuItem value="PASTOR">Pastor</MenuItem>
                <MenuItem value="DEACON">Diácono</MenuItem>
                <MenuItem value="CONGREGANT">Congregado</MenuItem>
                <MenuItem value="VISITOR">Visitante</MenuItem>
              </TextField>
            </Stack>
          </Stack>
        </FormSection>

        <FormSection title="Contato e Grupos" icon={<ContactPhoneIcon />}>
          <Stack spacing={2}>
            <Stack direction={{ xs: 'column', md: 'row' }} spacing={2}>
              <TextField label="Telefone" value={phone} onChange={(event) => setPhone(event.target.value)} fullWidth />
              <TextField label="E-mail" type="email" value={email} onChange={(event) => setEmail(event.target.value)} fullWidth />
            </Stack>
            <Select
              multiple
              displayEmpty
              value={groupIds}
              onChange={(event) => {
                const value = event.target.value;
                setGroupIds(typeof value === 'string' ? value.split(',') : value);
              }}
              renderValue={(selected) => {
                if (!selected.length) {
                  return 'Selecione os grupos';
                }

                return groups
                  .filter((group) => selected.includes(group.id))
                  .map((group) => group.name)
                  .join(', ');
              }}
              fullWidth
            >
              {groups.map((group) => (
                <MenuItem key={group.id} value={group.id}>
                  {group.name}
                </MenuItem>
              ))}
            </Select>
          </Stack>
        </FormSection>

        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} justifyContent="flex-end">
          <Button variant="outlined" size="large" onClick={() => navigate('/admin/members')}>
            Cancelar
          </Button>
          <Button variant="contained" size="large" disabled={saving} onClick={handleSave}>
            {saving ? 'Salvando...' : 'Salvar Membro'}
          </Button>
        </Stack>
      </Stack>
    </AdminLayout>
  );
}

function FormSection({ children, icon, title }: { children: React.ReactNode; icon: React.ReactNode; title: string }) {
  return (
    <Card variant="outlined" sx={{ p: 3, borderColor: '#d7dee8' }}>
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
