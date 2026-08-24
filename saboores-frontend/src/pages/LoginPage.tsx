import {
  Alert,
  Anchor,
  Box,
  Button,
  Container,
  Paper,
  PasswordInput,
  Stack,
  Text,
  TextInput,
} from '@mantine/core';
import { IconAlertCircle } from '@tabler/icons-react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { AppLogo } from '../components/AppLogo';
import { APP_TAGLINE } from '../constants/app';
import { env } from '../config/env';
import { useSession } from '../contexts/session-context';
import { emailPlaceholder, isValidEmail } from '../utils/auth';

const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, 'Informe seu e-mail')
    .refine(isValidEmail, 'E-mail inválido'),
  password: z.string().min(1, 'Informe sua senha'),
});

type LoginForm = z.infer<typeof loginSchema>;

interface LocationState {
  from?: { pathname?: string };
}

export function LoginPage() {
  const { isAuthenticated, login, isSubmitting } = useSession();
  const location = useLocation();
  const redirectTo = (location.state as LocationState | null)?.from?.pathname ?? '/';

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });

  const onSubmit = async (values: LoginForm) => {
    try {
      await login(values);
      // Sucesso: o Navigate abaixo cuida do redirecionamento.
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Não foi possível entrar.';
      setError('root', { message });
    }
  };

  if (isAuthenticated) {
    return <Navigate to={redirectTo} replace />;
  }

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
            {APP_TAGLINE}
          </Text>
        </Stack>

        <Paper withBorder shadow="md" p="xl" radius="lg">
          <form onSubmit={handleSubmit(onSubmit)} noValidate>
            <Stack>
              <TextInput
                label={env.allowedEmailDomain ? 'E-mail corporativo' : 'E-mail'}
                placeholder={emailPlaceholder(env.allowedEmailDomain)}
                type="email"
                autoComplete="email"
                withAsterisk
                error={errors.email?.message}
                {...register('email')}
              />

              <PasswordInput
                label="Senha"
                placeholder="••••••••"
                autoComplete="current-password"
                withAsterisk
                error={errors.password?.message}
                {...register('password')}
              />

              <Anchor
                component={Link}
                to="/esqueci-senha"
                fz="sm"
                c="dimmed"
                ta="right"
              >
                Esqueci minha senha
              </Anchor>

              {errors.root && (
                <Alert
                  color="red"
                  variant="light"
                  icon={<IconAlertCircle size={18} />}
                >
                  {errors.root.message}
                </Alert>
              )}

              <Button type="submit" size="md" fullWidth loading={isSubmitting}>
                Entrar
              </Button>
            </Stack>
          </form>
        </Paper>

        <Text ta="center" c="dimmed" fz="sm" mt="md">
          Ainda não tem conta?{' '}
          <Anchor component={Link} to="/register" fw={600}>
            Criar conta
          </Anchor>
        </Text>
      </Container>
    </Box>
  );
}
