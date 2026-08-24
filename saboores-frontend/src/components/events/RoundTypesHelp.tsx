import { ActionIcon, List, Modal, Stack, Text, ThemeIcon, Title } from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import {
  IconHelpCircle,
  IconPizza,
  IconToolsKitchen2,
} from '@tabler/icons-react';

/**
 * RP1 RN2 — explicação curta dos tipos de rodada ("entenda os tipos de rodada"),
 * acessível por um ícone "?". Reutilizável na tela de criação.
 */
export function RoundTypesHelp() {
  const [opened, { open, close }] = useDisclosure(false);

  return (
    <>
      <ActionIcon
        variant="subtle"
        color="saboores"
        radius="xl"
        size="lg"
        aria-label="Entenda os tipos de rodada"
        onClick={open}
      >
        <IconHelpCircle size={22} />
      </ActionIcon>

      <Modal opened={opened} onClose={close} title="Entenda os tipos de rodada" centered>
        <Stack gap="lg">
          <Stack gap={6}>
            <Title order={5}>
              <ThemeIcon
                variant="light"
                color="saboores"
                radius="sm"
                size="sm"
                mr={8}
                style={{ display: 'inline-flex', verticalAlign: 'middle' }}
              >
                <IconToolsKitchen2 size={14} />
              </ThemeIcon>
              Encomenda (preço fixo)
            </Title>
            <Text c="dimmed" fz="sm">
              Cada pessoa faz seu pedido e paga um preço fixo por item, antes da
              retirada. Bom para busca de pastéis, venda de salgados, marmitas —
              qualquer coisa com preço por unidade. O organizador pode incluir
              uma taxa de serviço por pedido, sempre exibida separada no total.
            </Text>
          </Stack>

          <Stack gap={6}>
            <Title order={5}>
              <ThemeIcon
                variant="light"
                color="grape"
                radius="sm"
                size="sm"
                mr={8}
                style={{ display: 'inline-flex', verticalAlign: 'middle' }}
              >
                <IconPizza size={14} />
              </ThemeIcon>
              Racha de pizza
            </Title>
            <Text c="dimmed" fz="sm">
              O grupo compra pizzas juntos e <strong>divide o custo igualmente</strong>.
              Cada pessoa vota nos sabores que toparia e diz quantas fatias costuma
              comer. Depois da compra, o organizador registra o custo real e cada
              um paga sua parte no PIX dele.
            </Text>
            <List size="sm" c="dimmed" spacing={2}>
              <List.Item>O valor é só uma <strong>estimativa</strong> até a compra.</List.Item>
              <List.Item>Você entra uma vez; só o organizador cancela.</List.Item>
              <List.Item>Dá para editar sua entrada por 10 minutos.</List.Item>
            </List>
          </Stack>
        </Stack>
      </Modal>
    </>
  );
}
