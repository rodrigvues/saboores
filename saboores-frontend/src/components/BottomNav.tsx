import { Fragment, type ReactNode } from 'react';
import {
  IconLayoutDashboard,
  IconPlus,
  IconReceipt2,
  IconToolsKitchen2,
  IconTrophy,
  IconUserCircle,
} from '@tabler/icons-react';
import { Link, useLocation } from 'react-router-dom';
import { FeatureHint } from './ui/FeatureHint';
import type { FeatureHintId } from '../contexts/feature-hints-context';
import { useSession } from '../contexts/session-context';
import { useIsDesktop } from '../hooks/useIsDesktop';
import classes from './BottomNav.module.css';

interface HintMeta {
  id: FeatureHintId;
  title: string;
  description: string;
  cta: { label: string; to: string };
  icon: ReactNode;
}

interface NavSlot {
  to: string;
  label: string;
  icon: ReactNode;
  /** Marca ativo só no match exato (evita o pai capturar rotas filhas). */
  exact?: boolean;
  /** Dica de novidade ancorada neste item (coachmark). */
  hint?: HintMeta;
}

function isActive(pathname: string, to: string, exact?: boolean): boolean {
  if (to === '/' || exact) return pathname === to;
  return pathname.startsWith(to);
}

/**
 * Barra inferior (mobile), estilo Instagram/TikTok. Os itens respeitam o papel:
 * quem gerencia (ORGANIZER/ADMIN) vê o "Painel" no lugar de "Pedidos" (que vai
 * para o topo). "Criar" é o botão central, sempre destacado. Renderizar dentro
 * de um wrapper `hiddenFrom="sm"`.
 */
export function BottomNav() {
  const { pathname } = useLocation();
  const { isAdmin, isOrganizer } = useSession();
  const isDesktop = useIsDesktop();
  const isManager = isAdmin || isOrganizer;

  const left: NavSlot[] = [
    { to: '/', label: 'Rodadas', icon: <IconToolsKitchen2 size={23} />, exact: true },
    isManager
      ? { to: '/painel', label: 'Painel', icon: <IconLayoutDashboard size={23} /> }
      : { to: '/pedidos', label: 'Pedidos', icon: <IconReceipt2 size={23} /> },
  ];
  const right: NavSlot[] = [
    {
      to: '/ranking',
      label: 'Ranking',
      icon: <IconTrophy size={23} />,
      hint: {
        id: 'ranking-v1',
        icon: <IconTrophy size={18} />,
        title: 'Conheça o Ranking',
        description: 'Veja quem mais manda nas rodadas e dispute o topo da firma.',
        cta: { label: 'Ver ranking', to: '/ranking' },
      },
    },
    {
      to: '/conta',
      label: 'Conta',
      icon: <IconUserCircle size={23} />,
      hint: {
        id: 'profile-v1',
        icon: <IconUserCircle size={18} />,
        title: 'Seu perfil agora é seu',
        description: 'Personalize foto, apelido e time na sua conta.',
        cta: { label: 'Personalizar', to: '/conta' },
      },
    },
  ];

  const renderItem = (slot: NavSlot) => {
    const link = (
      <Link
        to={slot.to}
        className={classes.item}
        data-active={isActive(pathname, slot.to, slot.exact) ? 'true' : undefined}
        aria-label={slot.label}
      >
        {slot.icon}
        <span className={classes.label}>{slot.label}</span>
      </Link>
    );

    if (!slot.hint) return <Fragment key={slot.to}>{link}</Fragment>;

    return (
      <FeatureHint
        key={slot.to}
        id={slot.hint.id}
        enabled={!isDesktop}
        position="top"
        withDot={false}
        icon={slot.hint.icon}
        title={slot.hint.title}
        description={slot.hint.description}
        cta={slot.hint.cta}
      >
        {link}
      </FeatureHint>
    );
  };

  return (
    <nav className={classes.bar} aria-label="Navegação principal">
      {left.map(renderItem)}

      <div className={classes.centerSlot}>
        <Link to="/criar" className={classes.center} aria-label="Criar rodada">
          <span className={classes.centerCircle}>
            <IconPlus size={26} />
          </span>
          <span className={classes.centerLabel}>Criar</span>
        </Link>
      </div>

      {right.map(renderItem)}
    </nav>
  );
}
