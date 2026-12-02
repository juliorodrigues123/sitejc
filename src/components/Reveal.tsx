import React from 'react';
import { motion, useReducedMotion } from 'motion/react';

/** Curva suave usada em todas as entradas do site (editorial, nada saltitante). */
export const EASE_SOFT = [0.22, 0.61, 0.36, 1] as const;

interface RevealProps {
  children: React.ReactNode;
  /** Atraso em segundos — use para escalonar itens de uma mesma grade. */
  delay?: number;
  /** Deslocamento vertical inicial em pixels. */
  y?: number;
  className?: string;
  /** Elemento que recebe a animação (div, article, li ou section). */
  as?: 'div' | 'article' | 'li' | 'section';
}

/**
 * Entrada discreta ao rolar: fade + subida curta, disparada uma única vez.
 * Respeita `prefers-reduced-motion` e mantém o conteúdo sempre visível.
 */
export function Reveal({
  children,
  delay = 0,
  y = 20,
  className,
  as = 'div',
}: RevealProps) {
  const reducedMotion = useReducedMotion();
  const Tag = motion[as];

  return (
    <Tag
      className={className}
      initial={reducedMotion ? false : { opacity: 0, y }}
      whileInView={reducedMotion ? undefined : { opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.06, margin: '0px 0px -40px 0px' }}
      transition={{ duration: 0.55, delay, ease: EASE_SOFT }}
    >
      {children}
    </Tag>
  );
}
