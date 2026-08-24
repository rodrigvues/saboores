import { useMemo, useState } from 'react';
import {
  Alert,
  Button,
  Chip,
  Group,
  NumberInput,
  Stack,
  Switch,
  Text,
  Title,
} from '@mantine/core';
import { IconAlertCircle, IconCandy, IconPizza } from '@tabler/icons-react';
import type {
  PizzaFlavor,
  PreferenceAnswer,
  PreferenceQuestion,
} from '../../types/api';

export interface ParticipationDraft {
  flavorIds: string[];
  slicesWanted: number;
  answers: Record<string, boolean>;
}

interface Props {
  flavors: PizzaFlavor[];
  questions: PreferenceQuestion[];
  maxFlavors: number;
  maxSlices: number;
  initial?: ParticipationDraft;
  pending?: boolean;
  error?: string | null;
  submitLabel: string;
  onSubmit: (payload: {
    flavorIds: string[];
    slicesWanted: number;
    answers: PreferenceAnswer[];
  }) => void;
  onCancel?: () => void;
}

/**
 * Formulário de participação no racha (RP5): votos de sabor (doces separados),
 * fatias e perguntas sim/não. O `onSubmit` recebe o payload pronto; quem chama é
 * responsável pela confirmação (useConfirm) na criação.
 */
export function PizzaParticipationForm({
  flavors,
  questions,
  maxFlavors,
  maxSlices,
  initial,
  pending,
  error,
  submitLabel,
  onSubmit,
  onCancel,
}: Props) {
  const [selected, setSelected] = useState<string[]>(initial?.flavorIds ?? []);
  const [slices, setSlices] = useState<number>(initial?.slicesWanted ?? 2);
  const [answers, setAnswers] = useState<Record<string, boolean>>(
    initial?.answers ?? {},
  );
  const [localError, setLocalError] = useState<string | null>(null);

  const savory = useMemo(() => flavors.filter((f) => !f.isSweet), [flavors]);
  const sweet = useMemo(() => flavors.filter((f) => f.isSweet), [flavors]);
  const atLimit = selected.length >= maxFlavors;

  const toggleFlavor = (id: string) => {
    setSelected((current) => {
      if (current.includes(id)) {
        return current.filter((f) => f !== id);
      }
      if (current.length >= maxFlavors) {
        return current;
      }
      return [...current, id];
    });
  };

  const handleSubmit = () => {
    setLocalError(null);
    if (selected.length === 0) {
      setLocalError('Escolha ao menos um sabor que você toparia.');
      return;
    }
    if (!slices || slices < 1) {
      setLocalError('Diga quantas fatias você costuma comer.');
      return;
    }
    onSubmit({
      flavorIds: selected,
      slicesWanted: slices,
      answers: questions.map((q) => ({
        questionId: q.id,
        answer: answers[q.id] ?? false,
      })),
    });
  };

  const renderChips = (list: PizzaFlavor[]) => (
    <Group gap="xs">
      {list.map((flavor) => {
        const checked = selected.includes(flavor.id);
        return (
          <Chip
            key={flavor.id}
            checked={checked}
            disabled={!checked && atLimit}
            onChange={() => toggleFlavor(flavor.id)}
            color="grape"
            variant="outline"
          >
            {flavor.name}
          </Chip>
        );
      })}
    </Group>
  );

  return (
    <Stack gap="lg">
      {(localError || error) && (
        <Alert color="red" variant="light" icon={<IconAlertCircle size={18} />}>
          {localError ?? error}
        </Alert>
      )}

      <Stack gap="xs">
        <Group justify="space-between" align="center">
          <Title order={6} fw={700}>
            <IconPizza
              size={16}
              style={{ verticalAlign: 'middle', marginRight: 6 }}
            />
            Sabores salgados
          </Title>
          <Text fz="xs" c={atLimit ? 'red' : 'dimmed'}>
            {selected.length}/{maxFlavors} sabores
          </Text>
        </Group>
        {savory.length > 0 ? (
          renderChips(savory)
        ) : (
          <Text fz="sm" c="dimmed">
            Sem sabores salgados cadastrados.
          </Text>
        )}
      </Stack>

      {sweet.length > 0 && (
        <Stack gap="xs">
          <Title order={6} fw={700}>
            <IconCandy
              size={16}
              style={{ verticalAlign: 'middle', marginRight: 6 }}
            />
            Sabores doces
          </Title>
          {renderChips(sweet)}
        </Stack>
      )}

      <NumberInput
        label="Quantas fatias você geralmente come?"
        description="Pra gente ter uma noção e recomendar quantas pizzas comprar."
        value={slices}
        onChange={(value) => setSlices(typeof value === 'number' ? value : 0)}
        min={1}
        max={maxSlices}
        clampBehavior="strict"
        allowDecimal={false}
        maw={260}
      />

      {questions.length > 0 && (
        <Stack gap="sm">
          <Title order={6} fw={700}>
            Mais algumas perguntas
          </Title>
          {questions.map((question) => (
            <Switch
              key={question.id}
              label={question.text}
              checked={answers[question.id] ?? false}
              onChange={(e) => {
                const checked = e.currentTarget.checked;
                setAnswers((current) => ({
                  ...current,
                  [question.id]: checked,
                }));
              }}
            />
          ))}
        </Stack>
      )}

      <Group justify="flex-end" mt="xs">
        {onCancel && (
          <Button variant="default" onClick={onCancel} disabled={pending}>
            Cancelar
          </Button>
        )}
        <Button onClick={handleSubmit} loading={pending} color="grape">
          {submitLabel}
        </Button>
      </Group>
    </Stack>
  );
}
