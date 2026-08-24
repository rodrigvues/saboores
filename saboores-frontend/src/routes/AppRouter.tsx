import { lazy, Suspense } from 'react';
import { Route, Routes } from 'react-router-dom';
import { AppLayout } from '../layouts/AppLayout';
import { FullPageLoader } from '../components/ui/FullPageLoader';
import { ProtectedRoute } from './ProtectedRoute';
import { AdminRoute } from './AdminRoute';
import { ManagerRoute } from './ManagerRoute';
import { useSession } from '../contexts/session-context';

// Code-splitting por rota: cada página vira um chunk próprio.
const LoginPage = lazy(() =>
  import('../pages/LoginPage').then((m) => ({ default: m.LoginPage })),
);
const RegisterPage = lazy(() =>
  import('../pages/RegisterPage').then((m) => ({ default: m.RegisterPage })),
);
const ForgotPasswordPage = lazy(() =>
  import('../pages/ForgotPasswordPage').then((m) => ({
    default: m.ForgotPasswordPage,
  })),
);
const ResetPasswordPage = lazy(() =>
  import('../pages/ResetPasswordPage').then((m) => ({
    default: m.ResetPasswordPage,
  })),
);
const RoundsPage = lazy(() =>
  import('../pages/RoundsPage').then((m) => ({ default: m.RoundsPage })),
);
const RoundDetailPage = lazy(() =>
  import('../pages/RoundDetailPage').then((m) => ({ default: m.RoundDetailPage })),
);
const CartPage = lazy(() =>
  import('../pages/CartPage').then((m) => ({ default: m.CartPage })),
);
const OrderSuccessPage = lazy(() =>
  import('../pages/OrderSuccessPage').then((m) => ({ default: m.OrderSuccessPage })),
);
const MyOrdersPage = lazy(() =>
  import('../pages/MyOrdersPage').then((m) => ({ default: m.MyOrdersPage })),
);
const NotFoundPage = lazy(() =>
  import('../pages/NotFoundPage').then((m) => ({ default: m.NotFoundPage })),
);
const AccountPage = lazy(() =>
  import('../pages/AccountPage').then((m) => ({ default: m.AccountPage })),
);
const RankingPage = lazy(() =>
  import('../pages/RankingPage').then((m) => ({ default: m.RankingPage })),
);
const PublicProfilePage = lazy(() =>
  import('../pages/PublicProfilePage').then((m) => ({
    default: m.PublicProfilePage,
  })),
);
const EventParticipantsPage = lazy(() =>
  import('../pages/EventParticipantsPage').then((m) => ({
    default: m.EventParticipantsPage,
  })),
);
const PanelRoundsPage = lazy(() =>
  import('../pages/panel/PanelRoundsPage').then((m) => ({ default: m.PanelRoundsPage })),
);
const PanelRoundDetailPage = lazy(() =>
  import('../pages/panel/PanelRoundDetailPage').then((m) => ({
    default: m.PanelRoundDetailPage,
  })),
);
const RoundFormPage = lazy(() =>
  import('../pages/panel/RoundFormPage').then((m) => ({ default: m.RoundFormPage })),
);
const CreateRoundPage = lazy(() =>
  import('../pages/CreateRoundPage').then((m) => ({ default: m.CreateRoundPage })),
);
const PizzaRoundFormPage = lazy(() =>
  import('../pages/panel/PizzaRoundFormPage').then((m) => ({
    default: m.PizzaRoundFormPage,
  })),
);
const TypeFormPage = lazy(() =>
  import('../pages/panel/TypeFormPage').then((m) => ({ default: m.TypeFormPage })),
);
const AdminUsersPage = lazy(() =>
  import('../pages/admin/AdminUsersPage').then((m) => ({ default: m.AdminUsersPage })),
);

export function AppRouter() {
  const { isBootstrapping } = useSession();

  // Aguarda o silent refresh do boot antes de decidir rota (evita "piscar" o login).
  if (isBootstrapping) {
    return <FullPageLoader />;
  }

  return (
    <Suspense fallback={<FullPageLoader />}>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/esqueci-senha" element={<ForgotPasswordPage />} />
        <Route path="/redefinir-senha" element={<ResetPasswordPage />} />

        <Route element={<ProtectedRoute />}>
          <Route element={<AppLayout />}>
            <Route index element={<RoundsPage />} />
            <Route path="rodadas/:eventId" element={<RoundDetailPage />} />
            <Route
              path="rodadas/:eventId/participantes"
              element={<EventParticipantsPage />}
            />
            <Route path="carrinho" element={<CartPage />} />
            <Route path="pedidos" element={<MyOrdersPage />} />
            <Route path="pedido/sucesso" element={<OrderSuccessPage />} />
            <Route path="conta" element={<AccountPage />} />
            <Route path="ranking" element={<RankingPage />} />
            <Route path="perfil/:id" element={<PublicProfilePage />} />

            {/* Criar: escolha do tipo de rodada. Cada modo abre seu formulário;
                RoundFormPage também atende a edição (painel). */}
            <Route path="criar" element={<CreateRoundPage />} />
            <Route path="criar/racha" element={<PizzaRoundFormPage />} />
            <Route path="criar/encomenda" element={<RoundFormPage />} />

            {/* Painel: gestão de rodadas (ORGANIZER vinculado ou ADMIN). */}
            <Route element={<ManagerRoute />}>
              <Route path="painel" element={<PanelRoundsPage />} />
              <Route
                path="painel/rodadas/:eventId"
                element={<PanelRoundDetailPage />}
              />
              <Route
                path="painel/rodadas/:eventId/editar"
                element={<RoundFormPage />}
              />
              <Route path="painel/tipos/:typeId/editar" element={<TypeFormPage />} />
            </Route>

            {/* Admin: diretório de usuários. */}
            <Route element={<AdminRoute />}>
              <Route path="admin" element={<AdminUsersPage />} />
            </Route>

            <Route path="*" element={<NotFoundPage />} />
          </Route>
        </Route>
      </Routes>
    </Suspense>
  );
}
