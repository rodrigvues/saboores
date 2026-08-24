import { useState } from 'react';
import {
  ActionIcon,
  Alert,
  Badge,
  Box,
  Button,
  Group,
  Menu,
  Modal,
  Pagination,
  PasswordInput,
  Stack,
  Table,
  Text,
  TextInput,
} from '@mantine/core';
import { useDebouncedValue } from '@mantine/hooks';
import {
  IconCheck,
  IconDotsVertical,
  IconKey,
  IconSearch,
  IconUserCheck,
  IconUserOff,
} from '@tabler/icons-react';
import { PageHeader } from '../../components/ui/PageHeader';
import { DataState } from '../../components/ui/DataState';
import {
  useResetUserPassword,
  useToggleUserStatus,
  useUsers,
} from '../../hooks';
import { useConfirm } from '../../contexts/confirm-context';
import { formatDate } from '../../utils/format';
import type { AdminUserListItem } from '../../types/api';

const PAGE_SIZE = 20;

function roleLabel(role: AdminUserListItem['role']): string {
  if (role === 'ORGANIZER') return 'Organizador';
  if (role === 'ADMIN') return 'Administrador';
  return 'Participante';
}

export function AdminUsersPage() {
  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch] = useDebouncedValue(searchInput, 350);
  const [page, setPage] = useState(1);
  const [resetTarget, setResetTarget] = useState<AdminUserListItem | null>(null);

  const confirm = useConfirm();
  const toggleStatus = useToggleUserStatus();

  const search = debouncedSearch.trim();
  const query = useUsers({ search: search || undefined, page, pageSize: PAGE_SIZE });

  const handleToggleStatus = async (u: AdminUserListItem) => {
    const ok = await confirm({
      title: u.active ? 'Desativar usuário?' : 'Reativar usuário?',
      message: u.active ? (
        <>
          <Text component="span" fw={600}>
            {u.fullName}
          </Text>{' '}
          não conseguirá mais entrar e terá as sessões encerradas. O histórico é
          preservado.
        </>
      ) : (
        <>
          Reativar o acesso de{' '}
          <Text component="span" fw={600}>
            {u.fullName}
          </Text>
          ?
        </>
      ),
      confirmLabel: u.active ? 'Desativar' : 'Reativar',
      danger: u.active,
    });
    if (!ok) return;
    toggleStatus.mutate({ id: u.id, active: !u.active });
  };

  const result = query.data;

  return (
    <Stack gap="lg">
      <PageHeader
        title="Usuários"
        description="Gerencie participantes e organizadores: ativar/desativar contas e redefinir senhas."
        backTo="/admin"
        backLabel="Admin"
      />

      <TextInput
        placeholder="Buscar por nome ou e-mail"
        leftSection={<IconSearch size={16} />}
        value={searchInput}
        onChange={(e) => {
          setSearchInput(e.currentTarget.value);
          setPage(1);
        }}
        maw={420}
      />

      <DataState
        isLoading={query.isLoading}
        isError={query.isError}
        error={query.error}
        onRetry={() => query.refetch()}
      >
        {result && result.data.length === 0 ? (
          <Text c="dimmed" py="xl" ta="center">
            Nenhum usuário encontrado.
          </Text>
        ) : (
          <Box style={{ overflowX: 'auto' }}>
            <Table striped highlightOnHover verticalSpacing="sm" miw={640}>
              <Table.Thead>
                <Table.Tr>
                  <Table.Th>Nome</Table.Th>
                  <Table.Th>E-mail</Table.Th>
                  <Table.Th>Papel</Table.Th>
                  <Table.Th>Status</Table.Th>
                  <Table.Th>Criado em</Table.Th>
                  <Table.Th w={56} />
                </Table.Tr>
              </Table.Thead>
              <Table.Tbody>
                {result?.data.map((u) => (
                  <Table.Tr key={u.id}>
                    <Table.Td>{u.fullName}</Table.Td>
                    <Table.Td>
                      <Text fz="sm" c="dimmed">
                        {u.email}
                      </Text>
                    </Table.Td>
                    <Table.Td>{roleLabel(u.role)}</Table.Td>
                    <Table.Td>
                      <Badge
                        color={u.active ? 'teal' : 'gray'}
                        variant="light"
                        size="sm"
                      >
                        {u.active ? 'Ativo' : 'Desativado'}
                      </Badge>
                    </Table.Td>
                    <Table.Td>
                      <Text fz="sm" c="dimmed">
                        {formatDate(u.createdAt)}
                      </Text>
                    </Table.Td>
                    <Table.Td>
                      <Menu position="bottom-end" withArrow>
                        <Menu.Target>
                          <ActionIcon variant="subtle" color="gray" aria-label="Ações">
                            <IconDotsVertical size={18} />
                          </ActionIcon>
                        </Menu.Target>
                        <Menu.Dropdown>
                          <Menu.Item
                            leftSection={<IconKey size={16} />}
                            onClick={() => setResetTarget(u)}
                          >
                            Resetar senha
                          </Menu.Item>
                          {u.active ? (
                            <Menu.Item
                              color="red"
                              leftSection={<IconUserOff size={16} />}
                              onClick={() => handleToggleStatus(u)}
                            >
                              Desativar
                            </Menu.Item>
                          ) : (
                            <Menu.Item
                              color="teal"
                              leftSection={<IconUserCheck size={16} />}
                              onClick={() => handleToggleStatus(u)}
                            >
                              Reativar
                            </Menu.Item>
                          )}
                        </Menu.Dropdown>
                      </Menu>
                    </Table.Td>
                  </Table.Tr>
                ))}
              </Table.Tbody>
            </Table>
          </Box>
        )}

        {result && result.totalPages > 1 && (
          <Group justify="center" mt="md">
            <Pagination value={page} onChange={setPage} total={result.totalPages} />
          </Group>
        )}
      </DataState>

      <ResetPasswordModal
        target={resetTarget}
        onClose={() => setResetTarget(null)}
      />
    </Stack>
  );
}

function ResetPasswordModal({
  target,
  onClose,
}: {
  target: AdminUserListItem | null;
  onClose: () => void;
}) {
  const resetPassword = useResetUserPassword();
  const [value, setValue] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  const close = () => {
    setValue('');
    setError(null);
    setDone(false);
    onClose();
  };

  const submit = async () => {
    if (value.length < 8) {
      setError('A senha deve ter ao menos 8 caracteres.');
      return;
    }
    if (value.length > 72) {
      setError('A senha deve ter no máximo 72 caracteres.');
      return;
    }
    setError(null);
    if (!target) return;
    try {
      await resetPassword.mutateAsync({ id: target.id, newPassword: value });
      setDone(true);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Não foi possível redefinir.');
    }
  };

  return (
    <Modal opened={target !== null} onClose={close} title="Redefinir senha" centered>
      {done ? (
        <Stack>
          <Alert color="teal" variant="light" icon={<IconCheck size={18} />}>
            Senha redefinida. Informe a nova senha ao usuário — as sessões dele
            foram encerradas.
          </Alert>
          <Group justify="flex-end">
            <Button onClick={close}>Fechar</Button>
          </Group>
        </Stack>
      ) : (
        <Stack>
          <Text fz="sm" c="dimmed">
            Defina uma nova senha para{' '}
            <Text component="span" fw={600}>
              {target?.fullName}
            </Text>
            . Não é necessária a senha anterior.
          </Text>
          <PasswordInput
            label="Nova senha"
            placeholder="Mínimo 8 caracteres"
            value={value}
            onChange={(e) => setValue(e.currentTarget.value)}
            error={error}
            data-autofocus
          />
          <Group justify="flex-end">
            <Button variant="default" onClick={close}>
              Cancelar
            </Button>
            <Button onClick={submit} loading={resetPassword.isPending}>
              Redefinir
            </Button>
          </Group>
        </Stack>
      )}
    </Modal>
  );
}
