'use client';

import { useEffect, useRef } from 'react';
import gsap from 'gsap';

/** Smooth entrance with blur and scale - react-bits style */
export function BlurEnter({ children, duration = 0.6, stagger = 0 }: { children: React.ReactNode; duration?: number; stagger?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!ref.current) return;
    gsap.fromTo(
      ref.current,
      { opacity: 0, filter: 'blur(8px)', y: 12, scale: 0.98 },
      { opacity: 1, filter: 'blur(0px)', y: 0, scale: 1, duration, ease: 'power2.out' }
    );
  }, [duration]);
  return <div ref={ref}>{children}</div>;
}

/** Depth effect: 3D perspective entrance */
export function DepthEnter({ children, duration = 0.7 }: { children: React.ReactNode; duration?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!ref.current) return;
    gsap.fromTo(
      ref.current,
      {
        opacity: 0,
        rotationX: 16,
        z: -40,
        scale: 0.92
      },
      {
        opacity: 1,
        rotationX: 0,
        z: 0,
        scale: 1,
        duration,
        ease: 'power2.out',
        perspective: 1200
      }
    );
  }, [duration]);
  return <div ref={ref} style={{ perspective: '1200px' }}>{children}</div>;
}

/** Float on hover - subtle bob animation */
export function FloatHover({ children, strength = 6 }: { children: React.ReactNode; strength?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!ref.current) return;
    const tl = gsap.timeline({ paused: true });
    tl.to(ref.current, { y: -strength, duration: 0.6, ease: 'sine.inOut' }, 0).to(ref.current, { y: 0, duration: 0.6, ease: 'sine.inOut' }, 0.6);

    const handleMouseEnter = () => tl.play();
    const handleMouseLeave = () => tl.reverse();

    ref.current.addEventListener('mouseenter', handleMouseEnter);
    ref.current.addEventListener('mouseleave', handleMouseLeave);

    return () => {
      ref.current?.removeEventListener('mouseenter', handleMouseEnter);
      ref.current?.removeEventListener('mouseleave', handleMouseLeave);
    };
  }, [strength]);
  return <div ref={ref}>{children}</div>;
}

/** Magnetic cursor: element follows mouse */
export function Magnetic({ children, strength = 0.4 }: { children: React.ReactNode; strength?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!ref.current) return;
    const handleMouseMove = (e: MouseEvent) => {
      if (!ref.current) return;
      const rect = ref.current.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dx = (e.clientX - cx) * strength;
      const dy = (e.clientY - cy) * strength;
      gsap.to(ref.current, { x: dx, y: dy, duration: 0.4, ease: 'power2.out' });
    };
    const handleMouseLeave = () => gsap.to(ref.current, { x: 0, y: 0, duration: 0.6, ease: 'elastic.out(1, 0.5)' });
    ref.current.addEventListener('mousemove', handleMouseMove);
    ref.current.addEventListener('mouseleave', handleMouseLeave);
    return () => {
      ref.current?.removeEventListener('mousemove', handleMouseMove);
      ref.current?.removeEventListener('mouseleave', handleMouseLeave);
    };
  }, [strength]);
  return <div ref={ref}>{children}</div>;
}

/** Staggered list animation */
export function StaggerList({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLUListElement>(null);
  useEffect(() => {
    if (!ref.current) return;
    gsap.fromTo(
      ref.current.children,
      { opacity: 0, y: 12 },
      { opacity: 1, y: 0, duration: 0.5, stagger: 0.08, ease: 'power2.out' }
    );
  }, []);
  return <ul ref={ref}>{children}</ul>;
}
