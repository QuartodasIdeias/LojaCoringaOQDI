import React, { useEffect, useState } from 'react';

const SCENES = [
  {
    src: '/media/bg/family-1.jpg',
    label: 'Momentos em família'
  },
  {
    src: '/media/bg/family-2.jpg',
    label: 'O prazer de presentear'
  },
  {
    src: '/media/bg/family-3.jpg',
    label: 'Sorrisos inesquecíveis'
  }
];

export function InteractiveMotionBackground({ styleType = 'mesh' }) {
  const [scrollProgress, setScrollProgress] = useState(0);
  const [timeTick, setTimeTick] = useState(0);
  const [mouseOffset, setMouseOffset] = useState({ x: 0, y: 0 });

  useEffect(() => {
    let rafId = null;
    const handleScroll = () => {
      if (rafId) return;
      rafId = requestAnimationFrame(() => {
        const docHeight = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
        const progress = Math.min(1, Math.max(0, window.scrollY / docHeight));
        setScrollProgress(progress);
        rafId = null;
      });
    };

    const handleMouse = (e) => {
      const nx = (e.clientX / window.innerWidth - 0.5) * 14;
      const ny = (e.clientY / window.innerHeight - 0.5) * 10;
      setMouseOffset({ x: nx, y: ny });
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('mousemove', handleMouse, { passive: true });
    handleScroll();

    const timer = setInterval(() => {
      setTimeTick((t) => (t + 1) % SCENES.length);
    }, 8000);

    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('mousemove', handleMouse);
      if (rafId) cancelAnimationFrame(rafId);
      clearInterval(timer);
    };
  }, []);

  const scrollScene = Math.min(SCENES.length - 1, Math.floor(scrollProgress * SCENES.length));
  const activeIdx = scrollProgress > 0.05 ? scrollScene : timeTick;
  const translateY = -(scrollProgress * 65);
  const scaleBase = 1.08 + scrollProgress * 0.09;

  if (styleType === 'solid') {
    return (
      <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none bg-zinc-950">
        <div className="absolute inset-0 bg-radial-[at_50%_0%] from-zinc-900 to-zinc-950" />
      </div>
    );
  }

  if (styleType === 'glass') {
    return (
      <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none bg-[#09090b]">
        <div className="absolute -top-40 -left-40 h-96 w-96 rounded-full bg-cyan-600/20 blur-[120px]" />
        <div className="absolute top-1/3 -right-40 h-96 w-96 rounded-full bg-purple-600/20 blur-[140px]" />
        <div className="absolute -bottom-40 left-1/3 h-96 w-96 rounded-full bg-blue-600/15 blur-[120px]" />
      </div>
    );
  }

  if (styleType === 'noise') {
    return (
      <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none bg-[#1c1917]">
        <div className="absolute -top-20 right-10 h-80 w-80 rounded-full bg-amber-600/10 blur-[100px]" />
        <div className="absolute bottom-10 left-10 h-80 w-80 rounded-full bg-emerald-700/10 blur-[120px]" />
      </div>
    );
  }

  return (
    <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none bg-zinc-950">
      {SCENES.map((scene, i) => {
        const isActive = i === activeIdx;
        return (
          <div
            key={scene.src}
            className="absolute inset-0 transition-opacity duration-[1600ms] ease-in-out"
            style={{ opacity: isActive ? 0.45 : 0 }}
          >
            <img
              src={scene.src}
              alt=""
              className="h-full w-full object-cover will-change-transform ken-burns-motion"
              style={{
                transform: `translate3d(${-mouseOffset.x}px, ${translateY - mouseOffset.y}px, 0) scale(${scaleBase})`
              }}
            />
          </div>
        );
      })}

      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 20% 15%, rgba(255, 255, 255, 0.08), transparent 48%), radial-gradient(circle at 80% 75%, rgba(161, 161, 170, 0.10), transparent 52%), linear-gradient(180deg, rgba(9, 9, 11, 0.68) 0%, rgba(24, 24, 27, 0.56) 45%, rgba(9, 9, 11, 0.84) 100%)'
        }}
      />
    </div>
  );
}
