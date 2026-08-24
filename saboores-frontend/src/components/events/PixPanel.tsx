import {
  Alert,
  Box,
  Button,
  CopyButton,
  Group,
  Image,
  Stack,
  Text,
  ThemeIcon,
} from '@mantine/core';
import { IconCheck, IconCopy, IconCreditCardPay } from '@tabler/icons-react';

interface PixPanelProps {
  pixKey: string | null;
  pixQrUrl?: string | null;
}

/**
 * Bloco de pagamento PIX por rodada (RP11) — chave + QR + copiar. Reaproveita a
 * estética do PIX da confirmação de pedido, trocando a fonte (env → rodada).
 */
export function PixPanel({ pixKey, pixQrUrl }: PixPanelProps) {
  return (
    <Stack gap="md" align="center">
      <Text fw={700} fz="lg">
        Pague com Pix
      </Text>

      {pixQrUrl ? (
        <Image src={pixQrUrl} alt="QR Code Pix" w={180} h={180} radius="md" />
      ) : (
        pixKey && (
          // Sem imagem de QR Code: orienta direto para a chave (sem placeholder).
          <Group gap="xs" wrap="nowrap">
            <ThemeIcon variant="light" color="saboores" radius="xl" size="lg">
              <IconCreditCardPay size={20} />
            </ThemeIcon>
            <Text fz="sm" c="dimmed">
              Pague usando a chave Pix abaixo.
            </Text>
          </Group>
        )
      )}

      {pixKey ? (
        <Stack gap={4} w="100%" align="center">
          <Text fz="xs" c="dimmed">
            Chave Pix do organizador
          </Text>
          <Box
            px="md"
            py="xs"
            bg="gray.0"
            style={{
              borderRadius: 8,
              fontFamily: 'var(--mantine-font-family-monospace)',
              wordBreak: 'break-all',
              textAlign: 'center',
            }}
          >
            {pixKey}
          </Box>
          <CopyButton value={pixKey} timeout={2000}>
            {({ copied, copy }) => (
              <Button
                variant="light"
                color={copied ? 'teal' : 'saboores'}
                leftSection={copied ? <IconCheck size={16} /> : <IconCopy size={16} />}
                onClick={copy}
              >
                {copied ? 'Chave copiada!' : 'Copiar chave Pix'}
              </Button>
            )}
          </CopyButton>
        </Stack>
      ) : (
        <Alert color="yellow" variant="light" w="100%">
          O organizador ainda não definiu a chave Pix desta rodada.
        </Alert>
      )}
    </Stack>
  );
}
