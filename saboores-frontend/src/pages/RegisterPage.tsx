import {
  Alert,
  Anchor,
  Box,
  Button,
  Container,
  Group,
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
import { Link, Navigate } from 'react-router-dom';
import { AppLogo } from '../components/AppLogo';
import { APP_TAGLINE } from '../constants/app';
import { env } from '../config/env';
import { useSession } from '../contexts/session-context';
import { emailPlaceholder, isAllowedEmailDomain, isValidEmail } from '../utils/auth';

const EMAIL_DOMAIN = env.allowedEmailDomain;

const registerSchema = z
  .object({
    name: z.string().trim().min(1, 'Informe seu nome'),
    surname: z.string().trim().min(1, 'Informe seu sobrenome'),
    email: z
      .string()
      .trim()
      .min(1, 'Informe seu e-mail')
      .refine(isValidEmail, 'E-mail inválido')
      // Restrição opcional de domínio (VITE_ALLOWED_EMAIL_DOMAIN). É só uma
      // validação amigável — o backend valida de novo, e é ele quem decide.
      .refine(
        (email) => isAllowedEmailDomain(email, EMAIL_DOMAIN),
        `Utilize um e-mail ${EMAIL_DOMAIN}`,
      ),
    password: z
      .string()
      .min(8, 'A senha deve ter ao menos 8 caracteres')
      .max(72, 'A senha deve ter no máximo 72 caracteres'),
    confirmPassword: z.string().min(1, 'Confirme sua senha'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    path: ['confirmPassword'],
    message: 'As senhas não conferem',
  });

type RegisterForm = z.infer<typeof registerSchema>;

export function RegisterPage() {
  const { isAuthenticated, register: registerUser, isSubmitting } = useSession();

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<RegisterForm>({
    resolver: zodResolver(registerSchema),
    defaultValues: { name: '', surname: '', email: '', password: '', confirmPassword: '' },
  });

  const onSubmit = async (values: RegisterForm) => {
    try {
      await registerUser({
        name: values.name,
        surname: values.surname,
        email: values.email,
        password: values.password,
      });
      // Sucesso: o Navigate abaixo cuida do redirecionamento.
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Não foi possível criar a conta.';
      setError('root', { message });
    }
  };

  if (isAuthenticated) {
    return <Navigate to="/" replace />;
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
      <Container size={440} w="100%" py="xl">
        <Stack align="center" gap={4} mb="lg">
          <AppLogo size="lg" />
          <Text c="dimmed" ta="center" fz="sm">
            {APP_TAGLINE}
          </Text>
        </Stack>

        <Paper withBorder shadow="md" p="xl" radius="lg">
          <form onSubmit={handleSubmit(onSubmit)} noValidate>
            <Stack>
              <Group grow align="flex-start">
                <TextInput
                  label="Nome"
                  placeholder="Nome"
                  autoComplete="given-name"
                  withAsterisk
                  error={errors.name?.message}
                  {...register('name')}
                />
                <TextInput
                  label="Sobrenome"
                  placeholder="Sobrenome"
                  autoComplete="family-name"
                  withAsterisk
                  error={errors.surname?.message}
                  {...register('surname')}
                />
              </Group>

              <TextInput
                label={EMAIL_DOMAIN ? 'E-mail corporativo' : 'E-mail'}
                placeholder={emailPlaceholder(EMAIL_DOMAIN)}
                type="email"
                autoComplete="email"
                withAsterisk
                error={errors.email?.message}
                {...register('email')}
              />

              <PasswordInput
                label="Senha"
                placeholder="Mínimo 8 caracteres"
                autoComplete="new-password"
                withAsterisk
                error={errors.password?.message}
                {...register('password')}
              />

              <PasswordInput
                label="Confirmar senha"
                placeholder="••••••••"
                autoComplete="new-password"
                withAsterisk
                error={errors.confirmPassword?.message}
                {...register('confirmPassword')}
              />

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
                Criar conta
              </Button>
            </Stack>
          </form>
        </Paper>

        <Text ta="center" c="dimmed" fz="sm" mt="md">
          Já tem conta?{' '}
          <Anchor component={Link} to="/login" fw={600}>
            Entrar
          </Anchor>
        </Text>
      </Container>
    </Box>
  );
}
