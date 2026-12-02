import BadgeOutlinedIcon from '@mui/icons-material/BadgeOutlined';
import ContactPhoneIcon from '@mui/icons-material/ContactPhone';
import PersonOutlineIcon from '@mui/icons-material/PersonOutline';
import {
  Alert,
  Avatar,
  Button,
  Card,
  Checkbox,
  FormControlLabel,
  FormGroup,
  MenuItem,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';

import { AdminLayout } from '../../layouts/AdminLayout';
import { FormPageSkeleton } from '../../components/LoadingSkeletons';
import { listGroups } from '../../services/groups';
import { getMember, updateMember } from '../../services/members';
import type { Group } from '../../services/types';
import { uploadMemberPhoto } from '../../services/uploads';

export function EditMemberPage() {
  const { memberId } = useParams();
  const navigate = useNavigate();
  const photoInputRef = useRef<HTMLInputElement | null>(null);
  const [groups, setGroups] = useState<Group[]>([]);
  const [name, setName] = useState('');
  const [birthDate, setBirthDate] = useState('');
  const [phone, setPhone] = useState('');
  const [photoPreviewUrl, setPhotoPreviewUrl] = useState('');
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [category, setCategory] = useState('MEMBER');
  const [status, setStatus] = useState('ACTIVE');
  const [groupIds, setGroupIds] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [initialValues, setInitialValues] = useState<string | null>(null);

  useEffect(() => {
    async function load() {
      setInitialValues(null);
      setLoading(true);
      if (!memberId) return;
      try {
        const [member, loadedGroups] = await Promise.all([getMember(memberId), listGroups()]);
        setName(member.name);
        setBirthDate(member.birth_date);
        setPhone(member.phone ?? '');
        setPhotoPreviewUrl(member.photo_url ?? '');
        setCategory(member.category);
        setStatus(member.status);
        setGroupIds(member.group_ids);
        setGroups(loadedGroups);
        setInitialValues(JSON.stringify([member.name, member.birth_date, member.phone ?? '', member.photo_url ?? '', member.category, member.status, [...member.group_ids].sort()]));
      } catch {
        setError('Não foi possível carregar o membro.');
      } finally {
        setLoading(false);
      }
    }

    void load();
  }, [memberId]);

  function toggleGroup(groupId: string) {
    setGroupIds((current) =>
      current.includes(groupId) ? current.filter((id) => id !== groupId) : [...current, groupId],
    );
  }

  function handlePhotoChange(file: File | undefined) {
    if (!file) return;
    setPhotoFile(file);
    setPhotoPreviewUrl((current) => {
      if (current && current.startsWith('blob:')) URL.revokeObjectURL(current);
      return URL.createObjectURL(file);
    });
  }

  const hasChanges = initialValues !== null && (photoFile !== null || JSON.stringify([name, birthDate, phone, photoPreviewUrl, category, status, [...groupIds].sort()]) !== initialValues);

  async function handleSave() {
    if (loading || saving || !hasChanges) return;
    if (!memberId || !name || !birthDate || !category) {
      setError('Preencha nome, data de nascimento e categoria.');
      return;
    }

    setSaving(true);
    setError(null);
    try {
      const uploadedPhoto = photoFile ? await uploadMemberPhoto(photoFile) : null;
      await updateMember(memberId, {
        name,
        birth_date: birthDate,
        phone: phone || null,
        photo_url: uploadedPhoto?.url ?? (photoPreviewUrl || null),
        category,
        status,
        group_ids: groupIds,
      });
      navigate(`/admin/members/${memberId}`);
    } catch {
      setError('Não foi possível salvar o membro.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <AdminLayout title="Editar Membro" backTo={memberId ? `/admin/members/${memberId}` : '/admin/members'}>
      <Stack spacing={3} maxWidth={920}>
        {loading ? <FormPageSkeleton /> : null}
        {error ? <Alert severity="error">{error}</Alert> : null}
        {!loading ? <FormSection title="Dados do Membro" icon={<PersonOutlineIcon />}>
          <Stack direction={{ xs: 'column', md: 'row' }} spacing={3} alignItems="center">
            <Avatar src={photoPreviewUrl || undefined} sx={{ width: 112, height: 112, fontSize: 38 }}>{name.charAt(0) || 'M'}</Avatar>
            <input ref={photoInputRef} hidden accept="image/*" type="file" onChange={(event) => handlePhotoChange(event.target.files?.[0])} />
            <Stack spacing={2} flex={1} width="100%">
              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} alignItems={{ sm: 'center' }}>
                <Button variant="outlined" onClick={() => photoInputRef.current?.click()}>Alterar Foto</Button>
                <Typography color="text.secondary">{photoFile?.name ?? 'Nenhum arquivo selecionado'}</Typography>
              </Stack>
              <TextField label="Nome Completo" value={name} onChange={(event) => setName(event.target.value)} fullWidth />
            </Stack>
          </Stack>
        </FormSection> : null}
        {!loading ? <FormSection title="Informações Pessoais" icon={<BadgeOutlinedIcon />}>
          <Stack direction={{ xs: 'column', md: 'row' }} spacing={2}>
            <TextField label="Data de Nascimento" type="date" value={birthDate} onChange={(event) => setBirthDate(event.target.value)} fullWidth InputLabelProps={{ shrink: true }} />
            <TextField select label="Categoria" value={category} onChange={(event) => setCategory(event.target.value)} fullWidth>
              <MenuItem value="MEMBER">Membro</MenuItem>
              <MenuItem value="PASTOR">Pastor</MenuItem>
              <MenuItem value="DEACON">Diácono</MenuItem>
              <MenuItem value="CONGREGANT">Congregado</MenuItem>
              <MenuItem value="VISITOR">Visitante</MenuItem>
            </TextField>
            <TextField select label="Status" value={status} onChange={(event) => setStatus(event.target.value)} fullWidth>
              <MenuItem value="ACTIVE">Ativo</MenuItem>
              <MenuItem value="INACTIVE">Inativo</MenuItem>
            </TextField>
          </Stack>
        </FormSection> : null}
        {!loading ? <FormSection title="Contato e Grupos" icon={<ContactPhoneIcon />}>
          <Stack spacing={2}>
            <Stack direction={{ xs: 'column', md: 'row' }} spacing={2}>
              <TextField label="Telefone" value={phone} onChange={(event) => setPhone(event.target.value)} fullWidth />
            </Stack>
            <Typography fontWeight={800}>Grupo</Typography>
            <FormGroup sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'repeat(2, 1fr)' }, gap: 1 }}>
              {groups.map((group) => (
                <FormControlLabel key={group.id} control={<Checkbox checked={groupIds.includes(group.id)} onChange={() => toggleGroup(group.id)} />} label={group.name} />
              ))}
            </FormGroup>
          </Stack>
        </FormSection> : null}
        {!loading ? <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} justifyContent="flex-end">
          <Button variant="outlined" size="large" onClick={() => navigate(memberId ? `/admin/members/${memberId}` : '/admin/members')}>Cancelar</Button>
          <Button variant="contained" size="large" disabled={saving || !hasChanges} onClick={handleSave}>{saving ? 'Salvando...' : 'Salvar Membro'}</Button>
        </Stack> : null}
      </Stack>
    </AdminLayout>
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
