/**
 * Camada única de feedback por "toast" (Mantine Notifications). Centraliza o
 * estilo das mensagens para que o app inteiro avise o usuário do mesmo jeito.
 *
 * Erros usam o estilo "warning" (amarelo) — chamam atenção sem o peso do
 * vermelho — e sempre exibem uma mensagem amigável. A maioria dos erros já
 * chega aqui normalizada como `ApiError` (ver `services/http.ts`).
 */
import { createElement } from 'react';
import { notifications } from '@mantine/notifications';
import {
  IconAlertTriangle,
  IconCheck,
  IconInfoCircle,
} from '@tabler/icons-react';
import { ApiError } from '../services/http';

/** Extrai uma mensagem amigável de qualquer valor de erro. */
export function toFriendlyMessage(error: unknown): string {
  if (error instanceof ApiError) return error.message;
  if (error instanceof Error && error.message) return error.message;
  if (typeof error === 'string' && error.trim()) return error;
  return 'Algo deu errado. Tente novamente em instantes.';
}

/** Toast de erro, no estilo "atenção" (amarelo). */
export function notifyError(error: unknown, fallback?: string): void {
  notifications.show({
    color: 'yellow',
    icon: createElement(IconAlertTriangle, { size: 18 }),
    title: 'Atenção',
    message: fallback ?? toFriendlyMessage(error),
    autoClose: 6000,
    withBorder: true,
  });
}

/** Toast de sucesso (verde). */
export function notifySuccess(message: string, title?: string): void {
  notifications.show({
    color: 'teal',
    icon: createElement(IconCheck, { size: 18 }),
    title,
    message,
    autoClose: 4000,
    withBorder: true,
  });
}

/** Toast informativo (azul). */
export function notifyInfo(message: string, title?: string): void {
  notifications.show({
    color: 'blue',
    icon: createElement(IconInfoCircle, { size: 18 }),
    title,
    message,
    autoClose: 4000,
    withBorder: true,
  });
}
