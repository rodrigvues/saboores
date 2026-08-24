import { useState } from 'react';
import {
  Alert,
  Button,
  Card,
  Group,
  Stack,
  Textarea,
  TextInput,
  Title,
} from '@mantine/core';
import { IconAlertCircle, IconDeviceFloppy, IconLock } from '@tabler/icons-react';
import { useNavigate, useParams } from 'react-router-dom';
import { PageHeader } from '../../components/ui/PageHeader';
import { DataState } from '../../components/ui/DataState';
import { TypeItemsEditor } from '../../components/panel/TypeItemsEditor';
import { makeItemDraft, type ItemDraft } from '../../components/panel/itemDraft';
import { useType, useUpdateType } from '../../hooks';

export function TypeFormPage() {
  const { typeId } = useParams();
  const navigate = useNavigate();
  const typeQuery = useType(typeId);
  const updateType = useUpdateType(typeId ?? '');

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [items, setItems] = useState<ItemDraft[]>([]);
  const [formError, setFormError] = useState<string | null>(null);
  const [loadedTypeId, setLoadedTypeId] = useState<string | null>(null);

  // Inicializa o form quando o tipo carrega (ajuste de estado em render, guardado
  // por id — padrão React p/ inicializar a partir de dados async).
  if (typeQuery.data && loadedTypeId !== typeQuery.data.id) {
    setLoadedTypeId(typeQuery.data.id);
    setName(typeQuery.data.title);
    setDescription(typeQuery.data.description ?? '');
    setItems(
      typeQuery.data.items
        .filter((item) => item.active)
        .map((item) =>
          makeItemDraft({ id: item.id, name: item.title, price: Number(item.price) }),
        ),
    );
  }

  const canEdit = typeQuery.data?.canEdit ?? false;

  const handleSubmit = async () => {
    setFormError(null);

    if (name.trim().length < 2) {
      setFormError('Dê um nome ao tipo (mín. 2 caracteres).');
      return;
    }
    const cleanItems = items
      .map((i) => ({
        id: i.id,
        name: i.name.trim(),
        price: Number(i.price),
        active: true,
      }))
      .filter((i) => i.name.length > 0);
    if (cleanItems.length === 0) {
      setFormError('O tipo precisa de ao menos um item com nome.');
      return;
    }
    if (cleanItems.some((i) => !Number.isFinite(i.price) || i.price <= 0)) {
      setFormError('Todo item precisa de um preço maior que zero.');
      return;
    }

    try {
      await updateType.mutateAsync({
        name: name.trim(),
        description: description.trim() ? description.trim() : null,
        items: cleanItems,
      });
      navigate(-1);
    } catch (error) {
      setFormError(
        error instanceof Error ? error.message : 'Não foi possível salvar o tipo.',
      );
    }
  };

  return (
    <>
      <PageHeader title="Editar tipo e itens" backTo="/painel" backLabel="Painel" />

      <DataState
        isLoading={typeQuery.isLoading}
        isError={typeQuery.isError}
        error={typeQuery.error}
        onRetry={typeQuery.refetch}
      >
        {typeQuery.data && (
          <Stack gap="lg" maw={620}>
            {!canEdit && (
              <Alert color="yellow" variant="light" icon={<IconLock size={18} />}>
                Você não tem permissão para editar este tipo (apenas quem o criou
                ou um admin). Para um cardápio diferente, crie um tipo novo ao
                montar a rodada.
              </Alert>
            )}
            {formError && (
              <Alert color="red" variant="light" icon={<IconAlertCircle size={18} />}>
                {formError}
              </Alert>
            )}

            <Card withBorder radius="lg" padding="lg">
              <Stack gap="md">
                <TextInput
                  label="Nome do tipo"
                  value={name}
                  onChange={(e) => setName(e.currentTarget.value)}
                  disabled={!canEdit}
                  required
                />
                <Textarea
                  label="Descrição (opcional)"
                  value={description}
                  onChange={(e) => setDescription(e.currentTarget.value)}
                  disabled={!canEdit}
                  autosize
                  minRows={2}
                />
                <div>
                  <Title order={6} mb={6} fw={600}>
                    Itens
                  </Title>
                  <TypeItemsEditor
                    items={items}
                    onChange={setItems}
                    disabled={!canEdit}
                  />
                </div>
              </Stack>
            </Card>

            <Group justify="flex-end">
              <Button
                variant="default"
                onClick={() => navigate(-1)}
                disabled={updateType.isPending}
              >
                Cancelar
              </Button>
              <Button
                leftSection={<IconDeviceFloppy size={18} />}
                onClick={handleSubmit}
                loading={updateType.isPending}
                disabled={!canEdit}
              >
                Salvar tipo
              </Button>
            </Group>
          </Stack>
        )}
      </DataState>
    </>
  );
}
