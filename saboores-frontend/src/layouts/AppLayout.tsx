import {
  ActionIcon,
  Avatar,
  Box,
  Button,
  Center,
  Container,
  Group,
  Indicator,
  Loader,
  Menu,
  Text,
  UnstyledButton,
} from '@mantine/core';
import { Fragment, Suspense } from 'react';
import {
  IconLayoutDashboard,
  IconLogout,
  IconPlus,
  IconReceipt2,
  IconShieldLock,
  IconShoppingCart,
  IconToolsKitchen2,
  IconTrophy,
  IconUserCircle,
} from '@tabler/icons-react';
import type { ReactNode } from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { AppLogo } from '../components/AppLogo';
import { BottomNav } from '../components/BottomNav';
import { FeatureHint } from '../components/ui/FeatureHint';
import { useCart } from '../contexts/cart-context';
import { useSession } from '../contexts/session-context';
import { useIsDesktop } from '../hooks/useIsDesktop';
import { initials } from '../utils/format';

interface NavItem {
  to: string;
  label: string;
  icon: ReactNode;
  /** Só ADMIN vê. */
  adminOnly?: boolean;
  /** ORGANIZER ou ADMIN veem (gestão de rodadas). */
  managerOnly?: boolean;
  /** Marca ativo só no match exato (evita o pai capturar rotas filhas). */
  exact?: boolean;
}

const NAV_ITEMS: NavItem[] = [
  { to: '/', label: 'Rodadas', icon: <IconToolsKitchen2 size={18} /> },
  { to: '/pedidos', label: 'Meus pedidos', icon: <IconReceipt2 size={18} /> },
  { to: '/ranking', label: 'Ranking', icon: <IconTrophy size={18} /> },
  // Painel: gestão de quem já organiza (USER comum vira ORGANIZER ao criar).
  {
    to: '/painel',
    label: 'Painel',
    icon: <IconLayoutDashboard size={18} />,
    managerOnly: true,
  },
  { to: '/admin', label: 'Admin', icon: <IconShieldLock size={18} />, adminOnly: true },
];

function isActivePath(pathname: string, to: string, exact?: boolean): boolean {
  if (to === '/' || exact) return pathname === to;
  return pathname.startsWith(to);
}

export function AppLayout() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { user, isAdmin, isOrganizer, logout } = useSession();
  const { totalUnits } = useCart();
  const isDesktop = useIsDesktop();

  const isManager = isAdmin || isOrganizer;
  const visibleNav = NAV_ITEMS.filter(
    (item) =>
      (!item.adminOnly || isAdmin) && (!item.managerOnly || isManager),
  );

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  return (
    <Box mih="100dvh" bg="gray.0" display="flex" style={{ flexDirection: 'column' }}>
      <Box
        component="header"
        bg="white"
        style={{
          position: 'sticky',
          top: 0,
          zIndex: 100,
          borderBottom: '1px solid var(--mantine-color-gray-2)',
        }}
      >
        <Container size="lg" h={64}>
          <Group h="100%" justify="space-between" wrap="nowrap">
            <Link to="/" style={{ textDecoration: 'none', color: 'inherit' }}>
              <AppLogo />
            </Link>

            {/* Navegação desktop (top bar completa). */}
            <Group gap={4} visibleFrom="sm" wrap="nowrap">
              {visibleNav.map((item) => {
                const button = (
                  <Button
                    component={Link}
                    to={item.to}
                    size="sm"
                    leftSection={item.icon}
                    variant={isActivePath(pathname, item.to, item.exact) ? 'light' : 'subtle'}
                    color={isActivePath(pathname, item.to, item.exact) ? 'saboores' : 'gray'}
                  >
                    {item.label}
                  </Button>
                );
                return item.to === '/ranking' ? (
                  <FeatureHint
                    key={item.to}
                    id="ranking-v1"
                    enabled={isDesktop}
                    position="bottom"
                    dismissOnClick
                    icon={<IconTrophy size={18} />}
                    title="Conheça o Ranking"
                    description="Veja quem mais manda nas rodadas e dispute o topo da firma."
                    cta={{ label: 'Ver ranking', to: '/ranking' }}
                  >
                    {button}
                  </FeatureHint>
                ) : (
                  <Fragment key={item.to}>{button}</Fragment>
                );
              })}

              {/* Entry point único de criação (rodadas hoje; outros tipos no futuro). */}
              <Button
                component={Link}
                to="/criar"
                size="sm"
                leftSection={<IconPlus size={18} />}
                variant="filled"
                color="saboores"
              >
                Criar
              </Button>

              <Indicator
                label={totalUnits}
                size={18}
                disabled={totalUnits === 0}
                color="red"
                offset={6}
              >
                <Button
                  component={Link}
                  to="/carrinho"
                  size="sm"
                  leftSection={<IconShoppingCart size={18} />}
                  variant={isActivePath(pathname, '/carrinho') ? 'light' : 'subtle'}
                  color={isActivePath(pathname, '/carrinho') ? 'saboores' : 'gray'}
                >
                  Carrinho
                </Button>
              </Indicator>

              {user && (
                <FeatureHint
                  id="profile-v1"
                  enabled={isDesktop}
                  position="bottom-end"
                  withDot={false}
                  dismissOnClick
                  icon={<IconUserCircle size={18} />}
                  title="Seu perfil agora é seu"
                  description="Personalize foto, apelido e time na sua conta."
                  cta={{ label: 'Personalizar', to: '/conta' }}
                >
                <Menu position="bottom-end" width={220} withArrow>
                  <Menu.Target>
                    <UnstyledButton ml="xs">
                      <Group gap="xs" wrap="nowrap">
                        <Avatar src={user.avatarUrl} color="saboores" radius="xl" size={34}>
                          {initials(user.fullName)}
                        </Avatar>
                        <Box visibleFrom="md">
                          <Text fz="sm" fw={600} lh={1.1}>
                            {user.name}
                          </Text>
                          {isAdmin && (
                            <Text fz="xs" c="saboores.7" fw={600}>
                              Administrador
                            </Text>
                          )}
                        </Box>
                      </Group>
                    </UnstyledButton>
                  </Menu.Target>
                  <Menu.Dropdown>
                    <Menu.Label>{user.fullName}</Menu.Label>
                    <Menu.Item style={{ pointerEvents: 'none' }}>
                      <Text fz="xs" c="dimmed" truncate>
                        {user.email}
                      </Text>
                    </Menu.Item>
                    <Menu.Divider />
                    <Menu.Item
                      component={Link}
                      to="/conta"
                      leftSection={<IconUserCircle size={16} />}
                    >
                      Minha conta
                    </Menu.Item>
                    <Menu.Item
                      color="red"
                      leftSection={<IconLogout size={16} />}
                      onClick={handleLogout}
                    >
                      Sair
                    </Menu.Item>
                  </Menu.Dropdown>
                </Menu>
                </FeatureHint>
              )}
            </Group>

            {/* Top bar mobile (slim): atalhos que não couberam na barra inferior.
                Quem gerencia tem "Painel" embaixo, então "Meus pedidos" sobe para
                cá; o Admin (menu a mais) também fica no topo. + carrinho. */}
            <Group gap={4} hiddenFrom="sm" wrap="nowrap">
              {isManager && (
                <ActionIcon
                  component={Link}
                  to="/pedidos"
                  variant={isActivePath(pathname, '/pedidos') ? 'light' : 'subtle'}
                  color={isActivePath(pathname, '/pedidos') ? 'saboores' : 'gray'}
                  size="lg"
                  aria-label="Meus pedidos"
                >
                  <IconReceipt2 size={22} />
                </ActionIcon>
              )}
              {isAdmin && (
                <ActionIcon
                  component={Link}
                  to="/admin"
                  variant={isActivePath(pathname, '/admin') ? 'light' : 'subtle'}
                  color={isActivePath(pathname, '/admin') ? 'saboores' : 'gray'}
                  size="lg"
                  aria-label="Admin"
                >
                  <IconShieldLock size={22} />
                </ActionIcon>
              )}
              <Indicator
                label={totalUnits}
                size={16}
                disabled={totalUnits === 0}
                color="red"
                offset={6}
              >
                <ActionIcon
                  component={Link}
                  to="/carrinho"
                  variant={isActivePath(pathname, '/carrinho') ? 'light' : 'subtle'}
                  color={isActivePath(pathname, '/carrinho') ? 'saboores' : 'gray'}
                  size="lg"
                  aria-label="Carrinho"
                >
                  <IconShoppingCart size={22} />
                </ActionIcon>
              </Indicator>
            </Group>
          </Group>
        </Container>
      </Box>

      <Box component="main" style={{ flex: 1 }}>
        {/* Espaço extra embaixo no mobile para a barra inferior não cobrir nada. */}
        <Container size="lg" pt="xl" pb={{ base: 96, sm: 'xl' }}>
          <Suspense
            fallback={
              <Center mih={240}>
                <Loader color="saboores" />
              </Center>
            }
          >
            <Outlet />
          </Suspense>
        </Container>
      </Box>

      {/* Barra de navegação inferior — só no mobile. */}
      <Box hiddenFrom="sm">
        <BottomNav />
      </Box>
    </Box>
  );
}
