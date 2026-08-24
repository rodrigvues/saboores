import { Button } from '@mantine/core';
import { IconMoodEmpty } from '@tabler/icons-react';
import { Link } from 'react-router-dom';
import { EmptyState } from '../components/ui/EmptyState';

export function NotFoundPage() {
  return (
    <EmptyState
      icon={<IconMoodEmpty size={32} />}
      title="Página não encontrada"
      description="O endereço que você tentou acessar não existe ou foi movido."
      action={
        <Button component={Link} to="/">
          Voltar para as rodadas
        </Button>
      }
    />
  );
}
