import { useEffect, type ReactNode } from 'react';
import {
  Button,
  Group,
  Indicator,
  Popover,
  Text,
  ThemeIcon,
  type FloatingPosition,
} from '@mantine/core';
import { useReducedMotion } from '@mantine/hooks';
import { Link, useLocation } from 'react-router-dom';
import {
  useFeatureHints,
  type FeatureHintId,
} from '../../contexts/feature-hints-context';

interface FeatureHintProps {
  id: FeatureHintId;
  title: string;
  description: string;
  /** Ação principal: rótulo + rota de destino. */
  cta: { label: string; to: string };
  /** Ícone em destaque no balão. */
  icon?: ReactNode;
  /** Só ativa quando o alvo está visível (breakpoint do nav). */
  enabled?: boolean;
  /** Lado em que o balão aparece em relação ao alvo. */
  position?: FloatingPosition;
  /** Mostra a bolinha pulsando sobre o alvo (envolve em <Indicator>). */
  withDot?: boolean;
  /**
   * Dispensa a dica ao clicar no alvo. Use quando o alvo não navega sozinho
   * (ex.: avatar que abre menu). Alvos que navegam já dispensam pela rota.
   */
  dismissOnClick?: boolean;
  /** O elemento-alvo (botão/link). Deve encaminhar ref. */
  children: ReactNode;
}

/**
 * Coachmark de novidade: um balão (Popover) ancorado a um elemento, com uma
 * bolinha opcional. Aparece quando é a vez desta dica (ver FeatureHintsProvider)
 * e some ao dispensar, ao clicar no alvo, ou ao já estar na tela da novidade.
 */
export function FeatureHint({
  id,
  title,
  description,
  cta,
  icon,
  enabled = true,
  position = 'bottom',
  withDot = true,
  dismissOnClick = false,
  children,
}: FeatureHintProps) {
  const { isActive, dismiss } = useFeatureHints();
  const reduced = useReducedMotion();
  const { pathname } = useLocation();
  const opened = enabled && isActive(id);

  // Já está na tela da novidade? Considera vista — não incomoda.
  useEffect(() => {
    if (opened && pathname === cta.to) dismiss(id);
  }, [opened, pathname, cta.to, dismiss, id]);

  const handleClickDismiss = () => {
    if (opened) dismiss(id);
  };

  let target: ReactNode;
  if (withDot) {
    // Bolinha pulsando sobre o alvo (e dispensa ao clicar nele).
    target = (
      <Indicator
        disabled={!opened}
        processing={!reduced}
        color="saboores"
        size={10}
        offset={4}
        onClickCapture={handleClickDismiss}
      >
        {children}
      </Indicator>
    );
  } else if (dismissOnClick) {
    // Sem bolinha, mas dispensa ao clicar (alvo que não navega — ex.: avatar).
    target = (
      <span style={{ display: 'inline-flex' }} onClickCapture={handleClickDismiss}>
        {children}
      </span>
    );
  } else {
    // Alvo "puro" (ex.: link do nav) — preserva o layout; dispensa pela rota.
    target = children;
  }

  return (
    <Popover
      opened={opened}
      position={position}
      withArrow
      shadow="md"
      radius="md"
      width={258}
      zIndex={300}
      transitionProps={{ transition: 'pop' }}
    >
      <Popover.Target>{target}</Popover.Target>
      <Popover.Dropdown>
        <Group gap="xs" wrap="nowrap" mb={6}>
          {icon && (
            <ThemeIcon variant="light" color="saboores" radius="xl" size={30}>
              {icon}
            </ThemeIcon>
          )}
          <Text fz="sm" fw={700} lh={1.2}>
            {title}
          </Text>
        </Group>
        <Text fz="xs" c="dimmed" mb="sm">
          {description}
        </Text>
        <Group justify="flex-end" gap="xs">
          <Button size="xs" variant="subtle" color="gray" onClick={() => dismiss(id)}>
            Agora não
          </Button>
          <Button
            size="xs"
            color="saboores"
            component={Link}
            to={cta.to}
            onClick={() => dismiss(id)}
          >
            {cta.label}
          </Button>
        </Group>
      </Popover.Dropdown>
    </Popover>
  );
}
