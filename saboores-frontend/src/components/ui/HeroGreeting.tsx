import { Fragment, useEffect, useState } from 'react';
import { VisuallyHidden } from '@mantine/core';
import { useReducedMotion } from '@mantine/hooks';
import { pickGreeting, pickSubtitle } from '../../utils/greeting';
import classes from './HeroGreeting.module.css';

/** Duração da animação de "digitando" antes de revelar a saudação. */
const TYPING_DURATION_MS = 1500;

interface HeroGreetingProps {
  /** Primeiro nome do usuário (opcional — a saudação se adapta sem ele). */
  name?: string;
}

export function HeroGreeting({ name }: HeroGreetingProps) {
  const reducedMotion = useReducedMotion();
  // Sorteados uma única vez por montagem: saudação diferente a cada visita.
  const [greeting] = useState(() => pickGreeting(name, new Date()));
  const [subtitle] = useState(() => pickSubtitle());
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    // Sem movimento: revela de imediato (a animação já é desligada via CSS).
    const delay = reducedMotion ? 0 : TYPING_DURATION_MS;
    const timer = window.setTimeout(() => setRevealed(true), delay);
    return () => window.clearTimeout(timer);
  }, [reducedMotion]);

  return (
    <section className={classes.hero}>
      {/* Só o título "carrega": os três pontos ocupam a própria linha do título
          para que a troca pela saudação seja limpa, sem pulo de layout. */}
      <div className={classes.headline} role="status" aria-live="polite">
        {revealed ? (
          <h1 className={classes.greeting}>
            {greeting.map((segment, index) =>
              segment.highlight ? (
                <span key={index} className={classes.name}>
                  {segment.text}
                </span>
              ) : (
                <Fragment key={index}>{segment.text}</Fragment>
              ),
            )}
          </h1>
        ) : (
          <>
            <span className={classes.dots} aria-hidden="true">
              <span />
              <span />
              <span />
            </span>
            <VisuallyHidden>Carregando saudação…</VisuallyHidden>
          </>
        )}
      </div>

      {/* O subtítulo já fica fixo desde o início — dá estrutura ao bloco. */}
      <p className={classes.subtitle}>{subtitle}</p>
    </section>
  );
}
