import { Alert, Button, Center, Loader, Stack } from '@mantine/core';
import { IconAlertTriangle } from '@tabler/icons-react';
import type { ReactNode } from 'react';

interface DataStateProps {
  isLoading: boolean;
  isError: boolean;
  error?: unknown;
  onRetry?: () => void;
  minHeight?: number;
  children: ReactNode;
}

/**
 * Padroniza os estados de carregamento/erro das queries.
 * Em sucesso, renderiza `children`.
 */
export function DataState({
  isLoading,
  isError,
  error,
  onRetry,
  minHeight = 240,
  children,
}: DataStateProps) {
  if (isLoading) {
    return (
      <Center mih={minHeight}>
        <Loader color="saboores" />
      </Center>
    );
  }

  if (isError) {
    const message =
      error instanceof Error
        ? error.message
        : 'Não foi possível carregar os dados.';
    return (
      <Alert
        color="red"
        variant="light"
        title="Algo deu errado"
        icon={<IconAlertTriangle size={18} />}
      >
        <Stack gap="sm" align="flex-start">
          <span>{message}</span>
          {onRetry && (
            <Button size="xs" variant="light" color="red" onClick={onRetry}>
              Tentar novamente
            </Button>
          )}
        </Stack>
      </Alert>
    );
  }

  return <>{children}</>;
}
