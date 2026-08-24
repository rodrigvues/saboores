import { useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Container,
  Paper,
  PasswordInput,
  Stack,
  Text,
} from '@mantine/core';
import { IconAlertCircle, IconCheck } from '@tabler/icons-react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { Link, useSearchParams } from 'react-router-dom';
import { AppLogo } from '../components/AppLogo';
import { useResetPassword } from '../hooks';

const schema = z
  .object({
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
type ResetForm = z.infer<typeof schema>;

export function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token') ?? '';
  const resetPassword = useResetPassword();
  const [done, setDone] = useState(false);

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<ResetForm>({
    resolver: zodResolver(schema),
    defaultValues: { newPassword: '', confirmNewPassword: '' },
  });

  const onSubmit = async (values: ResetForm) => {
    try {
      await resetPassword.mutateAsync({ token, newPassword: values.newPassword });
      setDone(true);
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : 'Não foi possível redefinir a senha.';
      setError('root', { message });
    }
  };

  return (
    <Box
      mih="100dvh"
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background:
          'linear-gradient(180deg, var(--mantine-color-saboores-0), var(--mantine-color-gray-0))',
      }}
    >
      <Container size={420} w="100%" py="xl">
        <Stack align="center" gap={4} mb="lg">
          <AppLogo size="lg" />
          <Text c="dimmed" ta="center" fz="sm">
            Definir nova senha
          </Text>
        </Stack>

        <Paper withBorder shadow="md" p="xl" radius="lg">
          {!token ? (
            <Stack>
              <Alert color="red" variant="light" icon={<IconAlertCircle size={18} />}>
                Link inválido. Solicite uma nova redefinição de senha.
              </Alert>
              <Button component={Link} to="/esqueci-senha" variant="light" fullWidth>
                Solicitar novo link
              </Button>
            </Stack>
          ) : done ? (
            <Stack>
              <Alert color="teal" variant="light" icon={<IconCheck size={18} />}>
                Senha redefinida com sucesso. Você já pode entrar com a nova senha.
              </Alert>
              <Button component={Link} to="/login" fullWidth>
                Ir para o login
              </Button>
            </Stack>
          ) : (
            <form onSubmit={handleSubmit(onSubmit)} noValidate>
              <Stack>
                <PasswordInput
                  label="Nova senha"
                  placeholder="Mínimo 8 caracteres"
                  autoComplete="new-password"
                  withAsterisk
                  error={errors.newPassword?.message}
                  {...register('newPassword')}
                />
                <PasswordInput
                  label="Confirmar nova senha"
                  placeholder="••••••••"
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
                <Button type="submit" fullWidth loading={resetPassword.isPending}>
                  Redefinir senha
                </Button>
              </Stack>
            </form>
          )}
        </Paper>
      </Container>
    </Box>
  );
}
