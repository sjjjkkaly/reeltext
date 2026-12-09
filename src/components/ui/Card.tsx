import type { ReactNode } from 'react';

interface CardProps {
  children: ReactNode;
  className?: string;
  glow?: boolean;
}

export function Card({ children, className = '', glow = false }: CardProps) {
  return (
    <div
      className={`rt-card rounded-2xl ${glow ? 'rt-glow-purple' : ''} ${className}`}
    >
      {children}
    </div>
  );
}
