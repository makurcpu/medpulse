'use client';

import React from 'react';

type RevealProps = {
  children: React.ReactNode;
  className?: string;
  /** ms delay before the reveal transition starts */
  delay?: number;
  /** direction of the entrance */
  direction?: 'up' | 'left' | 'right';
  as?: keyof JSX.IntrinsicElements;
};

/**
 * Reveals its children with a smooth fade/slide as it scrolls into view.
 */
export function Reveal({
  children,
  className = '',
  delay = 0,
  direction = 'up',
  as: Tag = 'div',
}: RevealProps) {
  const ref = React.useRef<HTMLElement | null>(null);
  const [visible, setVisible] = React.useState(false);

  React.useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setVisible(true);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15, rootMargin: '0px 0px -40px 0px' }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const dirClass =
    direction === 'left' ? 'reveal-left' : direction === 'right' ? 'reveal-right' : '';

  return React.createElement(
    Tag,
    {
      ref: ref as React.Ref<HTMLElement>,
      className: `reveal ${dirClass} ${visible ? 'in' : ''} ${className}`.trim(),
      style: { transitionDelay: `${delay}ms` },
    },
    children
  );
}
