/**
 * Tipos das respostas/requisições da API do Saboores.
 * Espelham exatamente o documento API-ENDPOINTS.md.
 *
 * Convenções da API:
 * - `name` de Event/Type/Item é exposto como `title`.
 * - Valores `Decimal` (preços/totais) vêm como `string`, ex.: "8".
 * - Datas em ISO 8601.
 */

export type Role = 'USER' | 'ORGANIZER' | 'ADMIN';

/** Status da rodada (evento). PDF: aberta / encerrada / rascunho. */
export type EventStatus = 'OPEN' | 'CLOSED' | 'DRAFT';

/** Modo da rodada: encomenda (preço fixo) ou racha de pizza (rateio igualitário). */
export type EventKind = 'STANDARD' | 'PIZZA_SPLIT';

/** Status do pedido. */
export type OrderStatus =
  | 'PENDING'
  | 'CONFIRMED'
  | 'DELIVERED'
  | 'CANCELLED'
  | 'EXPIRED';

/** Status de pagamento. */
export type PaymentStatus = 'WAITING_PAYMENT' | 'PAID' | 'NOT_PAID';

/** Formato simples de erro da API. */
export interface ApiErrorBody {
  message: string;
}

// ── /health ──────────────────────────────────────────────────
export interface HealthResponse {
  status: string;
  message: string;
}

// ── POST /auth/register ──────────────────────────────────────
export interface RegisterRequest {
  name: string;
  surname: string;
  email: string;
  password: string;
}

// ── POST /auth/login ─────────────────────────────────────────
export interface LoginRequest {
  email: string;
  password: string;
}

export interface User {
  id: string;
  name: string;
  surname: string;
  fullName: string;
  email: string;
  role: Role;
  /** F4.1 — identidade enriquecida (null quando não definidos). */
  displayName: string | null;
  avatarUrl: string | null;
  bio: string | null;
  team: string | null;
  createdAt: string;
}

/**
 * Resposta de register/login/refresh: perfil + access token (JWT curto).
 * O refresh token NÃO vem no corpo — fica no cookie httpOnly.
 */
export interface AuthResponse {
  user: User;
  accessToken: string;
}

// ── GET /events ──────────────────────────────────────────────
export interface EventListItem {
  id: string;
  title: string;
  description: string | null;
  kind: EventKind;
  typeId: string | null;
  typeTitle: string | null;
  startsAt: string;
  endsAt: string;
  status: EventStatus;
  /** Pizza: "≈ R$ X/pessoa" (motor). Null no pastel. */
  estimatedPerPerson: string | null;
}

// ── GET /events/:id ──────────────────────────────────────────
export interface EventTypeRef {
  id: string;
  title: string;
  description: string;
}

export interface EventCreatedBy {
  id: string;
  name: string;
  surname: string;
  fullName: string;
}

/** Item/sabor disponível em uma rodada. */
export interface Flavor {
  id: string;
  title: string;
  /** Decimal como string, ex.: "8". */
  price: string;
  active: boolean;
}

/** Config + custo do racha (RP3/RP9). Presente só quando kind === PIZZA_SPLIT. */
export interface EventPizzaConfig {
  maxFlavorsPerOrder: number | null;
  slicesPerPizza: number | null;
  avgLargePizzaPrice: string | null;
  pixKey: string | null;
  pixQrUrl: string | null;
  actualTotalCost: string | null;
  costEvidenceUrl: string | null;
  costRegisteredAt: string | null;
  choicesLockedAt: string | null;
}

export interface EventDetail {
  id: string;
  title: string;
  description: string | null;
  startsAt: string;
  endsAt: string;
  status: EventStatus;
  createdAt: string;
  /** Máximo de itens por pedido nesta rodada (default 15). No racha = teto de fatias. */
  maxItemsPerOrder: number;
  kind: EventKind;
  /** Taxa de serviço por pedido (encomenda). Null quando a rodada não cobra taxa. */
  serviceFee: string | null;
  /** Recebimento PIX da rodada (vale para os dois modos). */
  pixKey: string | null;
  pixQrUrl: string | null;
  /** Encomenda: tipo da rodada. Null no racha. */
  type: EventTypeRef | null;
  createdBy: EventCreatedBy;
  /** Itens da encomenda. Vazio no racha (lá os sabores vêm de GET /flavors). */
  flavors: Flavor[];
  /** Config do racha. Null na encomenda. */
  pizza: EventPizzaConfig | null;
}

// ── Itens de pedido (compartilhado entre respostas) ──────────
export interface OrderLineItem {
  itemId: string;
  title: string;
  quantity: number;
  /** Decimal como string. */
  unitPrice: string;
}

export interface OrderUser {
  id: string;
  name: string;
  surname: string;
  fullName: string;
  email: string;
}

// ── GET /events/:id/orders (admin) ───────────────────────────
export interface AdminOrder {
  id: string;
  user: OrderUser;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  createdAt: string;
  items: OrderLineItem[];
  /** Taxa de serviço da rodada (Decimal como string) ou null. Já somada em `total`. */
  serviceFee: string | null;
  /** Decimal como string. */
  total: string;
}

// ── GET /events/:id/summary (admin) ──────────────────────────
export interface SummaryTotalByItem {
  itemId: string;
  title: string;
  totalQuantity: number;
}

export interface SummaryPersonItem {
  itemId: string;
  title: string;
  quantity: number;
}

export interface SummaryPerson {
  orderId: string;
  user: Pick<OrderUser, 'id' | 'fullName' | 'email'>;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  items: SummaryPersonItem[];
  /** Taxa de serviço do pedido (Decimal como string) ou null. Já somada em `total`. */
  serviceFee: string | null;
  /** Decimal como string. */
  total: string;
}

export interface EventSummary {
  event: {
    id: string;
    title: string;
    status: EventStatus;
    startsAt: string;
    endsAt: string;
  };
  totalsByItem: SummaryTotalByItem[];
  byPerson: SummaryPerson[];
  /** Decimal como string. */
  grandTotal: string;
}

// ── POST /orders ─────────────────────────────────────────────
export interface CreateOrderItem {
  itemId: string;
  quantity: number;
}

export interface CreateOrderRequest {
  eventId: string;
  items: CreateOrderItem[];
}

export interface CreateOrderResponse {
  id: string;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  createdAt: string;
  event: { id: string; title: string };
  items: OrderLineItem[];
  /** Taxa de serviço da rodada (Decimal como string) ou null. Já somada em `total`. */
  serviceFee: string | null;
  total: string;
}

// ── GET /orders (pedidos do usuário do token) ────────────────
export interface UserOrder {
  id: string;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  createdAt: string;
  confirmedAt: string | null;
  cancelledAt: string | null;
  deliveredAt: string | null;
  event: {
    id: string;
    title: string;
    status: EventStatus;
    startsAt: string;
    endsAt: string;
  };
  items: OrderLineItem[];
  /** Taxa de serviço da rodada (Decimal como string) ou null. Já somada em `total`. */
  serviceFee: string | null;
  total: string;
}

// ── PATCH /orders/:id/cancel ─────────────────────────────────
export interface CancelOrderResponse {
  id: string;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  cancelledAt: string;
}

// ── PATCH /orders/:id/confirm-payment (admin/organizer) ──────
export interface ConfirmPaymentResponse {
  id: string;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  confirmedAt: string;
}

// ── PATCH /orders/:id/deliver (admin/organizer) ──────────────
export interface DeliverOrderResponse {
  id: string;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  deliveredAt: string;
}

// ── Fase 3/4: perfil, conta e governança ─────────────────────

// PATCH /profile/me (F3.3/F4.1) — todos opcionais; '' limpa o campo opcional.
export interface UpdateProfileRequest {
  name?: string;
  surname?: string;
  displayName?: string;
  bio?: string;
  team?: string;
}

// POST /auth/change-password (F3.4)
export interface ChangePasswordRequest {
  currentPassword: string;
  newPassword: string;
}

// POST /auth/forgot-password (F3.5)
export interface ForgotPasswordRequest {
  email: string;
}

// PATCH /auth/forgot-password (F3.5)
export interface ResetPasswordRequest {
  token: string;
  newPassword: string;
}

// GET /users (admin, F3.2) — DTO reduzido, sem dados sensíveis.
export interface AdminUserListItem {
  id: string;
  name: string;
  surname: string;
  fullName: string;
  email: string;
  role: Role;
  active: boolean;
  createdAt: string;
}

export interface PaginatedUsers {
  data: AdminUserListItem[];
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
}

export interface ListUsersParams {
  search?: string;
  page?: number;
  pageSize?: number;
}

// POST /users/:id/reset-password (admin, F3.2)
export interface ResetUserPasswordRequest {
  newPassword: string;
}

// PATCH /users/:id/status (admin, F3.2/F3.7)
export interface SetUserStatusRequest {
  active: boolean;
}

// Organizadores de um evento (F3.1)
export interface EventOrganizer {
  id: string;
  fullName: string;
  displayName: string | null;
  email: string;
  avatarUrl: string | null;
  since: string;
}

export interface InviteOrganizerRequest {
  email: string;
}

// GET /ranking (F4.4)
export interface RankingItem {
  position: number;
  id: string;
  displayName: string;
  avatarUrl: string | null;
  points: number;
}

// GET /profile/:id (F4.2/F4.3) — perfil público, sem e-mail/role.
export interface PublicProfile {
  id: string;
  displayName: string;
  avatarUrl: string | null;
  bio: string | null;
  team: string | null;
  stats: {
    roundsParticipated: number;
    itemsAcquired: number;
    points: number;
  };
  rank: number | null;
}

// GET /events/:id/participants (F4.2)
export interface EventParticipant {
  id: string;
  displayName: string;
  avatarUrl: string | null;
}

// ── CRUD de rodadas e tipos (Parte 1) ────────────────────────

// GET /types — picker/gestão de tipos.
export interface TypeListItem {
  id: string;
  title: string;
  description: string | null;
  itemCount: number;
  /** O usuário atual pode editar este tipo (dono ou ADMIN). */
  canEdit: boolean;
}

export interface TypeItem {
  id: string;
  title: string;
  /** Decimal como string, ex.: "8". */
  price: string;
  active: boolean;
}

// GET /types/:id — tipo + itens.
export interface TypeDetail {
  id: string;
  title: string;
  description: string | null;
  active: boolean;
  canEdit: boolean;
  items: TypeItem[];
}

/** Item enviado no create/update de tipo (preço em reais). */
export interface TypeItemInput {
  id?: string;
  name: string;
  price: number;
  active?: boolean;
}

// POST /types
export interface CreateTypeRequest {
  name: string;
  description?: string;
  items: { name: string; price: number }[];
}

// PATCH /types/:id
export interface UpdateTypeRequest {
  name?: string;
  description?: string | null;
  items: TypeItemInput[];
}

/** Tipo novo criado junto da rodada (modo B do POST /events). */
export interface NewTypePayload {
  name: string;
  description?: string;
  items: { name: string; price: number }[];
}

// POST /events — usa typeId existente OU newType inline. PIX obrigatório;
// taxa de serviço opcional (encomenda).
export interface CreateEventRequest {
  name: string;
  startsAt: string;
  endsAt: string;
  status?: EventStatus;
  typeId?: string;
  newType?: NewTypePayload;
  pixKey: string;
  pixQrUrl?: string;
  hasServiceFee?: boolean;
  serviceFeeAmount?: number;
}

// PATCH /events/:id (encomenda: nome/datas/status/PIX/taxa; racha: + config)
export interface UpdateEventRequest {
  name?: string;
  startsAt?: string;
  endsAt?: string;
  status?: EventStatus;
  maxFlavorsPerOrder?: number;
  slicesPerPizza?: number;
  avgLargePizzaPrice?: number;
  pixKey?: string;
  pixQrUrl?: string;
  hasServiceFee?: boolean;
  serviceFeeAmount?: number;
}

// ── Racha de pizza ───────────────────────────────────────────

/** GET /flavors?eventId= e /flavors/manage — catálogo de sabores (sem preço). */
export interface PizzaFlavor {
  id: string;
  name: string;
  isSweet: boolean;
  eventId: string | null;
  /** `true` = sabor padrão do sistema (sem evento). */
  isGlobal: boolean;
  canEdit: boolean;
}

// POST /flavors — sem eventId ⇒ global (ADMIN); com eventId ⇒ extra do evento.
export interface CreateFlavorRequest {
  name: string;
  isSweet?: boolean;
  eventId?: string;
}

// PATCH /flavors/:id
export interface UpdateFlavorRequest {
  name?: string;
  isSweet?: boolean;
  active?: boolean;
}

// GET /preference-questions — perguntas sim/não do formulário.
export interface PreferenceQuestion {
  id: string;
  key: string;
  text: string;
}

/** POST /events (racha) — sem Type; config do motor + PIX + sabores extras. */
export interface CreatePizzaEventRequest {
  kind: 'PIZZA_SPLIT';
  name: string;
  startsAt: string;
  endsAt: string;
  status?: EventStatus;
  maxFlavorsPerOrder?: number;
  slicesPerPizza?: number;
  avgLargePizzaPrice?: number;
  pixKey: string;
  pixQrUrl?: string;
  extraFlavors?: { name: string; isSweet?: boolean }[];
}

/** Resposta a uma pergunta sim/não do formulário. */
export interface PreferenceAnswer {
  questionId: string;
  answer: boolean;
}

// POST /orders (racha) — votos + fatias + respostas.
export interface CreatePizzaParticipationRequest {
  eventId: string;
  flavorIds: string[];
  slicesWanted: number;
  answers: PreferenceAnswer[];
}

// PATCH /orders/:id (racha) — edita a própria participação.
export interface UpdateParticipationRequest {
  flavorIds: string[];
  slicesWanted: number;
  answers: PreferenceAnswer[];
}

/** Participação no racha (resposta de criar/editar). */
export interface PizzaParticipation {
  id: string;
  kind: 'PIZZA_SPLIT';
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  createdAt: string;
  event: { id: string; title: string };
  slicesWanted: number | null;
  amountDue: string | null;
  estimatedPerPerson: string | null;
  editableUntil: string;
  flavors: { id: string; name: string; isSweet: boolean }[];
  answers: { questionId: string; key: string; text: string; answer: boolean }[];
}

/** GET /events/:id/summary (racha) — dashboard de recomendação (RP6). */
export interface PizzaDashboard {
  kind: 'PIZZA_SPLIT';
  event: {
    id: string;
    title: string;
    status: EventStatus;
    startsAt: string;
    endsAt: string;
    choicesLockedAt: string | null;
    costRegisteredAt: string | null;
    actualTotalCost: string | null;
    pixKey: string | null;
    pixQrUrl: string | null;
    costEvidenceUrl: string | null;
  };
  participants: number;
  totalSlices: number;
  recommendedPizzas: { total: number; savory: number; sweet: number };
  estimatedTotal: string;
  estimatedPerPerson: string | null;
  flavorVotes: {
    flavorId: string;
    name: string;
    isSweet: boolean;
    votes: number;
    suggestedPizzas: number;
  }[];
  preferences: {
    key: string;
    text: string;
    yes: number;
    no: number;
    suggestion: number | null;
  }[];
  byPerson: {
    orderId: string;
    user: { id: string; fullName: string; email: string };
    status: OrderStatus;
    paymentStatus: PaymentStatus;
    slicesWanted: number | null;
    amountDue: string | null;
    flavors: { id: string; name: string; isSweet: boolean }[];
  }[];
}
