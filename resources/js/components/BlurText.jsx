'use client';

import { useEffect, useRef, useState } from 'react';

const EASE_OUT = 'cubic-bezier(0.22, 1, 0.36, 1)';

/**
 * Lightweight GPU-composited text fade-in component.
 * Replaces heavy per-character/word blur & spring animations for smooth 60fps
 * rendering on low-end devices while preserving the BlurText prop interface.
 */
const BlurText = ({
  text = '',
  delay = 0,
  className = '',
  direction = 'top',
  threshold = 0.1,
  rootMargin = '0px',
  onAnimationComplete,
  stepDuration = 0.35,
  trigger = 'view',
  color,
  as: Component = 'span',
  style,
}) => {
  const ref = useRef(null);
  const [visible, setVisible] = useState(() => trigger === 'load');
  const completeRef = useRef(onAnimationComplete);
  completeRef.current = onAnimationComplete;

  useEffect(() => {
    if (visible) return undefined;
    if (trigger === 'hover' || trigger === 'click') {
      setVisible(true);
      return undefined;
    }

    const element = ref.current;
    if (!element) return undefined;

    if (typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      return undefined;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold, rootMargin }
    );

    observer.observe(element);
    return () => observer.disconnect();
  }, [visible, trigger, threshold, rootMargin]);

  const durationMs = Math.max(300, Math.min(700, Math.round(stepDuration * 1200)));
  const delayMs = Math.max(0, Math.min(250, delay));

  useEffect(() => {
    if (!visible || !completeRef.current) return undefined;
    const timer = window.setTimeout(() => {
      completeRef.current?.();
    }, durationMs + delayMs);
    return () => window.clearTimeout(timer);
  }, [visible, durationMs, delayMs]);

  const isInline = Component === 'span' && (!className || /\binline\b/.test(className));
  const offset = direction === 'bottom' ? '10px' : '-10px';

  return (
    <Component
      ref={ref}
      className={className}
      style={{
        display: isInline ? 'inline' : Component === 'span' ? 'inline-block' : 'block',
        textAlign: 'inherit',
        color,
        opacity: visible ? 1 : 0,
        transform: isInline
          ? undefined
          : visible
            ? 'translate3d(0, 0, 0)'
            : `translate3d(0, ${offset}, 0)`,
        transition: `opacity ${durationMs}ms ${EASE_OUT} ${delayMs}ms, transform ${durationMs}ms ${EASE_OUT} ${delayMs}ms`,
        ...(style || {}),
      }}
    >
      {text}
    </Component>
  );
};

export default BlurText;
