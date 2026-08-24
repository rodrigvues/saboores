import {
  Badge,
  Card,
  Group,
  SimpleGrid,
  Stack,
  Text,
  ThemeIcon,
  Title,
} from '@mantine/core';
import {
  IconChevronRight,
  IconPizza,
  IconToolsKitchen2,
} from '@tabler/icons-react';
import { useNavigate } from 'react-router-dom';
import { PageHeader } from '../components/ui/PageHeader';
import { RoundTypesHelp } from '../components/events/RoundTypesHelp';

/**
 * RP1 — escolha do tipo de rodada na criação, com a ajuda "?" (RoundTypesHelp).
 * Cada modo abre seu formulário: racha de pizza ou encomenda (preço fixo).
 */
export function CreateRoundPage() {
  const navigate = useNavigate();

  return (
    <>
      <PageHeader
        title="Criar rodada"
        backTo="/"
        backLabel="Rodadas"
        description="Que tipo de rodada você quer organizar?"
        action={<RoundTypesHelp />}
      />

      <SimpleGrid cols={{ base: 1, sm: 2 }} spacing="lg" maw={720}>
        <Card
          withBorder
          radius="lg"
          padding="lg"
          shadow="sm"
          role="button"
          tabIndex={0}
          style={{ cursor: 'pointer' }}
          onClick={() => navigate('/criar/racha')}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') navigate('/criar/racha');
          }}
        >
          <Stack gap="sm" h="100%">
            <Group justify="space-between" align="flex-start">
              <ThemeIcon size={48} radius="md" variant="light" color="grape">
                <IconPizza size={28} />
              </ThemeIcon>
              <Badge variant="light" color="grape" radius="sm">
                Novo
              </Badge>
            </Group>
            <Title order={4}>Racha de pizza</Title>
            <Text c="dimmed" fz="sm">
              O grupo compra pizzas juntos e divide o custo igualmente. Vota
              sabores, junta as fatias e o organizador fecha a conta.
            </Text>
            <Group gap={4} c="grape" mt="auto" fw={600} fz="sm">
              Criar racha <IconChevronRight size={16} />
            </Group>
          </Stack>
        </Card>

        <Card
          withBorder
          radius="lg"
          padding="lg"
          shadow="sm"
          role="button"
          tabIndex={0}
          style={{ cursor: 'pointer' }}
          onClick={() => navigate('/criar/encomenda')}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') navigate('/criar/encomenda');
          }}
        >
          <Stack gap="sm" h="100%">
            <Group justify="space-between" align="flex-start">
              <ThemeIcon size={48} radius="md" variant="light" color="saboores">
                <IconToolsKitchen2 size={28} />
              </ThemeIcon>
            </Group>
            <Title order={4}>Encomenda (preço fixo)</Title>
            <Text c="dimmed" fz="sm">
              Cada pessoa pede e paga um preço fixo por item, antes da retirada.
              Perfeita para busca de pastéis, venda de salgados, marmitas —
              qualquer coisa com preço por unidade.
            </Text>
            <Group gap={4} c="saboores" mt="auto" fw={600} fz="sm">
              Criar encomenda <IconChevronRight size={16} />
            </Group>
          </Stack>
        </Card>
      </SimpleGrid>
    </>
  );
}
