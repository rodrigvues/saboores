import { useState } from 'react';
import {
  Alert,
  Anchor,
  Box,
  Button,
  Container,
  Paper,
  Stack,
  Text,
  TextInput,
} from '@mantine/core';
import { IconArrowLeft, IconMailCheck } from '@tabler/icons-react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { Link } from 'react-router-dom';
import { AppLogo } from '../components/AppLogo';
import { env } from '../config/env';
import { useForgotPassword } from '../hooks';
import { emailPlaceholder, isValidEmail } from '../utils/auth';

const schema = z.object({
  email: z
    .string()
    .trim()
    .min(1, 'Informe seu e-mail')
    .refine(isValidEmail, 'E-mail inválido'),
});
type ForgotForm = z.infer<typeof schema>;

export function ForgotPasswordPage() {
  const forgot = useForgotPassword();
  const [sent, setSent] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ForgotForm>({
    resolver: zodResolver(schema),
    defaultValues: { email: '' },
  });

  // Resposta sempre genérica (anti-enumeração): mostramos o mesmo sucesso.
  const onSubmit = async (values: ForgotForm) => {
    try {
      await forgot.mutateAsync(values.email.trim().toLowerCase());
    } finally {
      setSent(true);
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
            Recuperação de senha
          </Text>
        </Stack>

        <Paper withBorder shadow="md" p="xl" radius="lg">
          {sent ? (
            <Stack>
              <Alert color="teal" variant="light" icon={<IconMailCheck size={18} />}>
                Se o e-mail existir, enviamos as instruções de redefinição. Confira
                sua caixa de entrada (e o spam).
              </Alert>
              <Button component={Link} to="/login" variant="light" fullWidth>
                Voltar para o login
              </Button>
            </Stack>
          ) : (
            <form onSubmit={handleSubmit(onSubmit)} noValidate>
              <Stack>
                <Text fz="sm" c="dimmed">
                  Informe seu e-mail e enviaremos um link para redefinir a senha.
                </Text>
                <TextInput
                  label={env.allowedEmailDomain ? 'E-mail corporativo' : 'E-mail'}
                  placeholder={emailPlaceholder(env.allowedEmailDomain)}
                  type="email"
                  autoComplete="email"
                  withAsterisk
                  error={errors.email?.message}
                  {...register('email')}
                />
                <Button type="submit" fullWidth loading={forgot.isPending}>
                  Enviar link
                </Button>
              </Stack>
            </form>
          )}
        </Paper>

        <Text ta="center" mt="md">
          <Anchor component={Link} to="/login" fz="sm" c="dimmed">
            <IconArrowLeft
              size={14}
              style={{ verticalAlign: 'middle', marginRight: 4 }}
            />
            Voltar para o login
          </Anchor>
        </Text>
      </Container>
    </Box>
  );
}
