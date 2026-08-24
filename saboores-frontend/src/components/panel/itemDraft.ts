/** Linha de item em edição (chave estável no cliente; `id` só em itens já salvos). */
export interface ItemDraft {
  key: string;
  id?: string;
  name: string;
  price: number | string;
}

export function makeItemDraft(partial?: Partial<ItemDraft>): ItemDraft {
  return {
    key:
      typeof crypto !== 'undefined' && 'randomUUID' in crypto
        ? crypto.randomUUID()
        : Math.random().toString(36).slice(2),
    name: '',
    price: '',
    ...partial,
  };
}
