import { ActionIcon, Button, Group, NumberInput, Stack, TextInput } from '@mantine/core';
import { IconPlus, IconTrash } from '@tabler/icons-react';
import { makeItemDraft, type ItemDraft } from './itemDraft';

interface TypeItemsEditorProps {
  items: ItemDraft[];
  onChange: (items: ItemDraft[]) => void;
  disabled?: boolean;
}

/**
 * Editor dos itens de um Tipo. Itens não têm CRUD avulso: são editados aqui,
 * dentro do formulário do Tipo (ou do "tipo novo" ao criar uma rodada).
 */
export function TypeItemsEditor({ items, onChange, disabled }: TypeItemsEditorProps) {
  const update = (key: string, patch: Partial<ItemDraft>) =>
    onChange(items.map((item) => (item.key === key ? { ...item, ...patch } : item)));

  const remove = (key: string) =>
    onChange(items.filter((item) => item.key !== key));

  const add = () => onChange([...items, makeItemDraft()]);

  return (
    <Stack gap="xs">
      {items.map((item) => (
        <Group key={item.key} gap="xs" wrap="nowrap" align="flex-start">
          <TextInput
            placeholder="Nome do item (ex.: Pastel de carne)"
            value={item.name}
            onChange={(e) => update(item.key, { name: e.currentTarget.value })}
            disabled={disabled}
            style={{ flex: 1 }}
          />
          <NumberInput
            placeholder="Preço"
            value={item.price}
            onChange={(value) => update(item.key, { price: value })}
            disabled={disabled}
            min={0}
            step={0.5}
            decimalScale={2}
            fixedDecimalScale
            prefix="R$ "
            w={130}
          />
          <ActionIcon
            color="red"
            variant="subtle"
            size="lg"
            aria-label="Remover item"
            disabled={disabled || items.length <= 1}
            onClick={() => remove(item.key)}
          >
            <IconTrash size={18} />
          </ActionIcon>
        </Group>
      ))}

      <Group>
        <Button
          variant="light"
          color="saboores"
          size="xs"
          leftSection={<IconPlus size={16} />}
          onClick={add}
          disabled={disabled}
        >
          Adicionar item
        </Button>
      </Group>
    </Stack>
  );
}
