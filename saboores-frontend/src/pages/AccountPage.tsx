import { useState } from 'react';
import {
  Alert,
  Avatar,
  Button,
  Divider,
  FileButton,
  Group,
  Paper,
  PasswordInput,
  Stack,
  Text,
  Textarea,
  TextInput,
  Title,
} from '@mantine/core';
import {
  IconAlertCircle,
  IconCamera,
  IconCheck,
  IconDeviceDesktop,
  IconLogout,
} from '@tabler/icons-react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { useNavigate } from 'react-router-dom';
import { PageHeader } from '../components/ui/PageHeader';
import { useSession } from '../contexts/session-context';
import { useConfirm } from '../contexts/confirm-context';
import { useChangePassword, useUpdateProfile, useUploadAvatar } from '../hooks';
import { initials } from '../utils/format';

const AVATAR_MAX_BYTES = 5 * 1024 * 1024;
const AVATAR_TYPES = ['image/png', 'image/jpeg', 'image/jpg'];

// ── Formulário de perfil (F3.3/F4.1) ─────────────────────────
const profileSchema = z.object({
  name: z.string().trim().min(2, 'Nome deve ter ao menos 2 caracteres'),
  surname: z.string().trim().min(2, 'Sobrenome deve ter ao menos 2 caracteres'),
  displayName: z
    .string()
    .trim()
    .max(40, 'Apelido deve ter no máximo 40 caracteres')
    .refine((v) => v === '' || v.length >= 2, 'Apelido deve ter ao menos 2 caracteres'),
  bio: z.string().trim().max(280, 'Bio deve ter no máximo 280 caracteres'),
  team: z.string().trim().max(60, 'Time/setor deve ter no máximo 60 caracteres'),
});
type ProfileForm = z.infer<typeof profileSchema>;

// ── Formulário de troca de senha (F3.4) ──────────────────────
const passwordSchema = z
  .object({
    currentPassword: z.string().min(1, 'Informe a senha atual'),
    newPassword: z
      .string()
      .min(8, 'A senha deve ter ao menos 8 caracteres')
      .max(72, 'A senha deve ter no máximo 72 caracteres'),
    confirmNewPassword: z.string().min(1, 'Confirme a nova senha'),
  })
  .refine((d) => d.newPassword === d.confirmNewPassword, {
    path: ['confirmNewPassword'],
    message: 'As senhas não conferem',
  });
type PasswordForm = z.infer<typeof passwordSchema>;

export function AccountPage() {
  const { user, logout, logoutAll } = useSession();
  const navigate = useNavigate();
  const confirm = useConfirm();

  if (!user) return null;

  return (
    <Stack gap="xl">
      <PageHeader
        title="Minha conta"
        description="Atualize seus dados, troque a senha e gerencie suas sessões."
      />
      <ProfileSection />
      <PasswordSection />
      <SettingsSection
        onLogout={async () => {
          await logout();
          navigate('/login', { replace: true });
        }}
        onLogoutAll={async () => {
          const ok = await confirm({
            title: 'Sair de todos os dispositivos?',
            message:
              'Todas as suas sessões serão encerradas, inclusive esta. Você precisará entrar novamente.',
            confirmLabel: 'Encerrar tudo',
            danger: true,
          });
          if (!ok) return;
          await logoutAll();
          navigate('/login', { replace: true });
        }}
      />
    </Stack>
  );
}

function ProfileSection() {
  const { user, isAdmin, isOrganizer } = useSession();
  const updateProfile = useUpdateProfile();
  const uploadAvatar = useUploadAvatar();
  const [saved, setSaved] = useState(false);
  const [avatarError, setAvatarError] = useState<string | null>(null);

  const handleAvatar = async (file: File | null) => {
    if (!file) return;
    setAvatarError(null);
    if (!AVATAR_TYPES.includes(file.type)) {
      setAvatarError('Envie uma imagem .png, .jpg ou .jpeg.');
      return;
    }
    if (file.size > AVATAR_MAX_BYTES) {
      setAvatarError('Imagem muito grande. O limite é 5MB.');
      return;
    }
    try {
      await uploadAvatar.mutateAsync(file);
    } catch (error) {
      setAvatarError(
        error instanceof Error ? error.message : 'Não foi possível enviar a foto.',
      );
    }
  };

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<ProfileForm>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: user?.name ?? '',
      surname: user?.surname ?? '',
      displayName: user?.displayName ?? '',
      bio: user?.bio ?? '',
      team: user?.team ?? '',
    },
  });

  if (!user) return null;

  const roleLabel = isAdmin
    ? 'Administrador'
    : isOrganizer
      ? 'Organizador'
      : 'Participante';

  const onSubmit = async (values: ProfileForm) => {
    setSaved(false);
    try {
      await updateProfile.mutateAsync(values);
      setSaved(true);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Não foi possível salvar.';
      setError('root', { message });
    }
  };

  return (
    <Paper withBorder p="xl" radius="lg">
      <Title order={4} mb="md">
        Perfil
      </Title>
      <Group align="flex-start" gap="xl" wrap="wrap">
        <Stack align="center" gap={6} maw={140}>
          <Avatar src={user.avatarUrl} color="saboores" radius="xl" size={96}>
            {initials(user.fullName)}
          </Avatar>
          <FileButton onChange={handleAvatar} accept="image/png,image/jpeg">
            {(props) => (
              <Button
                {...props}
                variant="subtle"
                size="compact-sm"
                leftSection={<IconCamera size={16} />}
                loading={uploadAvatar.isPending}
              >
                Alterar foto
              </Button>
            )}
          </FileButton>
          <Text fz="xs" c="dimmed" ta="center">
            PNG ou JPG, até 5MB
          </Text>
          {avatarError && (
            <Text fz="xs" c="red" ta="center">
              {avatarError}
            </Text>
          )}
          <Text fz="xs" c="dimmed">
            {roleLabel}
          </Text>
        </Stack>

        <form onSubmit={handleSubmit(onSubmit)} noValidate style={{ flex: 1, minWidth: 280 }}>
          <Stack>
            <Group grow align="flex-start">
              <TextInput
                label="Nome"
                withAsterisk
                error={errors.name?.message}
                {...register('name')}
              />
              <TextInput
                label="Sobrenome"
                withAsterisk
                error={errors.surname?.message}
                {...register('surname')}
              />
            </Group>

            <TextInput
              label="E-mail"
              description="O e-mail é sua credencial e não pode ser alterado."
              value={user.email}
              disabled
            />

            <TextInput
              label="Apelido"
              description="Exibido nas telas sociais (ranking, perfis). Em branco, usamos seu nome."
              placeholder="Como você quer ser chamado"
              error={errors.displayName?.message}
              {...register('displayName')}
            />

            <TextInput
              label="Time / setor"
              placeholder="Ex.: Tecnologia"
              error={errors.team?.message}
              {...register('team')}
            />

            <Textarea
              label="Bio"
              placeholder="Uma frase sobre você"
              autosize
              minRows={2}
              maxRows={4}
              error={errors.bio?.message}
              {...register('bio')}
            />

            {errors.root && (
              <Alert color="red" variant="light" icon={<IconAlertCircle size={18} />}>
                {errors.root.message}
              </Alert>
            )}
            {saved && (
              <Alert color="teal" variant="light" icon={<IconCheck size={18} />}>
                Perfil atualizado.
              </Alert>
            )}

            <Group justify="flex-end">
              <Button type="submit" loading={isSubmitting}>
                Salvar alterações
              </Button>
            </Group>
          </Stack>
        </form>
      </Group>
    </Paper>
  );
}

function PasswordSection() {
  const changePassword = useChangePassword();
  const [saved, setSaved] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<PasswordForm>({
    resolver: zodResolver(passwordSchema),
    defaultValues: { currentPassword: '', newPassword: '', confirmNewPassword: '' },
  });

  const onSubmit = async (values: PasswordForm) => {
    setSaved(false);
    try {
      await changePassword.mutateAsync({
        currentPassword: values.currentPassword,
        newPassword: values.newPassword,
      });
      setSaved(true);
      reset();
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Não foi possível trocar a senha.';
      setError('root', { message });
    }
  };

  return (
    <Paper withBorder p="xl" radius="lg">
      <Title order={4} mb={4}>
        Trocar senha
      </Title>
      <Text c="dimmed" fz="sm" mb="md">
        Por segurança, ao trocar a senha suas outras sessões são encerradas (esta
        permanece ativa).
      </Text>
      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        <Stack maw={420}>
          <PasswordInput
            label="Senha atual"
            autoComplete="current-password"
            withAsterisk
            error={errors.currentPassword?.message}
            {...register('currentPassword')}
          />
          <PasswordInput
            label="Nova senha"
            autoComplete="new-password"
            withAsterisk
            error={errors.newPassword?.message}
            {...register('newPassword')}
          />
          <PasswordInput
            label="Confirmar nova senha"
            autoComplete="new-password"
            withAsterisk
            error={errors.confirmNewPassword?.message}
            {...register('confirmNewPassword')}
          />

          {errors.root && (
            <Alert color="red" variant="light" icon={<IconAlertCircle size={18} />}>
              {errors.root.message}
            </Alert>
          )}
          {saved && (
            <Alert color="teal" variant="light" icon={<IconCheck size={18} />}>
              Senha alterada com sucesso.
            </Alert>
          )}

          <Group justify="flex-end">
            <Button type="submit" loading={isSubmitting}>
              Trocar senha
            </Button>
          </Group>
        </Stack>
      </form>
    </Paper>
  );
}

function SettingsSection({
  onLogout,
  onLogoutAll,
}: {
  onLogout: () => void;
  onLogoutAll: () => void;
}) {
  return (
    <Paper withBorder p="xl" radius="lg">
      <Title order={4} mb="md">
        Configurações
      </Title>
      <Group justify="space-between" align="center" wrap="wrap" gap="md">
        <Group gap="sm" wrap="nowrap">
          <IconLogout size={20} />
          <div>
            <Text fz="sm" fw={600}>
              Sair
            </Text>
            <Text fz="xs" c="dimmed">
              Encerra a sessão somente neste dispositivo.
            </Text>
          </div>
        </Group>
        <Button
          variant="light"
          color="gray"
          leftSection={<IconLogout size={16} />}
          onClick={onLogout}
        >
          Sair
        </Button>
      </Group>
      <Divider my="md" />
      <Group justify="space-between" align="center" wrap="wrap" gap="md">
        <Group gap="sm" wrap="nowrap">
          <IconDeviceDesktop size={20} />
          <div>
            <Text fz="sm" fw={600}>
              Sair de todos os dispositivos
            </Text>
            <Text fz="xs" c="dimmed">
              Encerra todas as sessões ativas, inclusive esta.
            </Text>
          </div>
        </Group>
        <Button
          variant="light"
          color="red"
          leftSection={<IconLogout size={16} />}
          onClick={onLogoutAll}
        >
          Encerrar tudo
        </Button>
      </Group>
      <Divider my="md" />
      <Text fz="xs" c="dimmed">
        Esqueceu a senha? Use a opção “Esqueci minha senha” na tela de login.
      </Text>
    </Paper>
  );
}
