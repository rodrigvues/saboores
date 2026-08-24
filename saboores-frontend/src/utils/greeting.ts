/**
 * Saudações da tela inicial. Combina a saudação por período do dia com um
 * conjunto de "títulos" sorteados (estilo chat do Claude) — a cada visita a
 * tela mostra uma mensagem diferente.
 *
 * A saudação é devolvida em "trechos" (segments): o trecho do nome é marcado
 * com `highlight` para ser pintado na cor da marca, enquanto o resto fica em
 * preto. Assim o componente controla a cor sem precisar fatiar a string.
 */

export type Salutation = 'Bom dia' | 'Boa tarde' | 'Boa noite';

/** Saudação conforme o horário local. */
export function getSalutation(date: Date): Salutation {
  const hour = date.getHours();
  if (hour >= 5 && hour < 12) return 'Bom dia';
  if (hour >= 12 && hour < 18) return 'Boa tarde';
  return 'Boa noite';
}

/** Um trecho da saudação. `highlight` = nome do usuário (cor da marca). */
export interface GreetingSegment {
  text: string;
  highlight?: boolean;
}

const t = (text: string): GreetingSegment => ({ text });
const hl = (name: string): GreetingSegment => ({ text: name, highlight: true });

/**
 * Construtores de saudação. Cada um recebe o primeiro nome (pode vir vazio) e a
 * saudação do período, e devolve os trechos. Sempre lidam com nome vazio.
 */
type GreetingBuilder = (name: string, salutation: Salutation) => GreetingSegment[];

const GREETING_BUILDERS: GreetingBuilder[] = [
  (name, s) =>
    name
      ? [t(`Opa, ${s.toLowerCase()}, `), hl(name), t('!')]
      : [t(`Opa, ${s.toLowerCase()}!`)],
  (name, s) => (name ? [t(`${s}, `), hl(name), t('!')] : [t(`${s}!`)]),
  (name, s) =>
    name ? [t('E aí, '), hl(name), t(`? ${s}!`)] : [t(`E aí? ${s}!`)],
  (name) =>
    name ? [t('Que bom te ver, '), hl(name), t('!')] : [t('Que bom te ver por aqui!')],
  (name) => (name ? [t('Salve, '), hl(name), t('!')] : [t('Salve!')]),
  (name) =>
    name
      ? [t('Bem-vindo de volta, '), hl(name), t('!')]
      : [t('Bem-vindo de volta!')],
  (name, s) => (name ? [t(`${s}, `), hl(name), t('. Bora?')] : [t(`${s}. Bora?`)]),
];

const SUBTITLES: string[] = [
  'Tudo certo? Que bom ter você por aqui.',
  'Pronto pra mais uma rodada? As abertas estão logo abaixo.',
  'Bora montar um pedido daqueles?',
  'Escolha uma rodada aberta e capriche no pedido.',
  'Seja bem-vindo! Dá uma olhada nas rodadas de hoje.',
  'Tá com fome? A gente resolve.',
];

function pickRandom<T>(items: T[]): T {
  return items[Math.floor(Math.random() * items.length)]!;
}

/** Sorteia uma saudação (em trechos), incorporando nome e período do dia. */
export function pickGreeting(
  name: string | undefined,
  date: Date,
): GreetingSegment[] {
  const salutation = getSalutation(date);
  return pickRandom(GREETING_BUILDERS)(name?.trim() ?? '', salutation);
}

/** Junta os trechos da saudação num texto puro (acessibilidade/testes). */
export function greetingToText(segments: GreetingSegment[]): string {
  return segments.map((segment) => segment.text).join('');
}

/** Sorteia um subtítulo de boas-vindas. */
export function pickSubtitle(): string {
  return pickRandom(SUBTITLES);
}
