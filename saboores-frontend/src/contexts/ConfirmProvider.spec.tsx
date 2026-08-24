import { describe, expect, it } from 'vitest';
import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Button } from '@mantine/core';
import { renderWithProviders } from '../test/render';
import { useConfirm } from './confirm-context';

function Probe({ onResult }: { onResult: (result: boolean) => void }) {
  const confirm = useConfirm();
  return (
    <Button
      onClick={async () => {
        const ok = await confirm({
          title: 'Tem certeza?',
          message: 'Esta ação é irreversível.',
          confirmLabel: 'Sim',
          cancelLabel: 'Não',
        });
        onResult(ok);
      }}
    >
      abrir
    </Button>
  );
}

describe('ConfirmProvider / useConfirm', () => {
  it('resolve true quando o usuário confirma', async () => {
    const user = userEvent.setup();
    const results: boolean[] = [];
    renderWithProviders(<Probe onResult={(r) => results.push(r)} />);

    await user.click(screen.getByRole('button', { name: 'abrir' }));
    expect(await screen.findByText('Tem certeza?')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Sim' }));
    await waitFor(() => expect(results).toEqual([true]));
  });

  it('resolve false quando o usuário cancela', async () => {
    const user = userEvent.setup();
    const results: boolean[] = [];
    renderWithProviders(<Probe onResult={(r) => results.push(r)} />);

    await user.click(screen.getByRole('button', { name: 'abrir' }));
    await user.click(await screen.findByRole('button', { name: 'Não' }));

    await waitFor(() => expect(results).toEqual([false]));
  });
});
