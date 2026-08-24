/** Formatação de datas/horas em pt-BR. */

const dateTimeFmt = new Intl.DateTimeFormat('pt-BR', {
  dateStyle: 'short',
  timeStyle: 'short',
});
const dateFmt = new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short' });
const timeFmt = new Intl.DateTimeFormat('pt-BR', { hour: '2-digit', minute: '2-digit' });

function toDate(iso: string): Date | null {
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? null : d;
}

export function formatDateTime(iso: string): string {
  const d = toDate(iso);
  return d ? dateTimeFmt.format(d) : '—';
}

export function formatDate(iso: string): string {
  const d = toDate(iso);
  return d ? dateFmt.format(d) : '—';
}

export function formatTime(iso: string): string {
  const d = toDate(iso);
  return d ? timeFmt.format(d) : '—';
}

/**
 * Janela de uma rodada. Se início e fim caem no mesmo dia, mostra a data uma
 * vez ("17/06/2026, 08:00 – 16:00"); caso contrário mostra ambos por extenso.
 */
export function formatEventWindow(startsAt: string, endsAt: string): string {
  const start = toDate(startsAt);
  const end = toDate(endsAt);
  if (!start || !end) return '—';

  const sameDay =
    start.getFullYear() === end.getFullYear() &&
    start.getMonth() === end.getMonth() &&
    start.getDate() === end.getDate();

  if (sameDay) {
    return `${dateFmt.format(start)}, ${timeFmt.format(start)} – ${timeFmt.format(end)}`;
  }
  return `${dateTimeFmt.format(start)} → ${dateTimeFmt.format(end)}`;
}

/** Iniciais a partir de um nome completo (para avatares). */
export function initials(fullName: string): string {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0]!.slice(0, 2).toUpperCase();
  return (parts[0]![0]! + parts[parts.length - 1]![0]!).toUpperCase();
}
