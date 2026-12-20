import { useEffect } from 'react';

export default function ClickVfx() {
  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      const vfx = document.createElement('div');
      vfx.style.position = 'fixed';
      vfx.style.left = `${e.clientX}px`;
      vfx.style.top = `${e.clientY}px`;
      vfx.style.width = '20px';
      vfx.style.height = '20px';
      vfx.style.marginLeft = '-10px';
      vfx.style.marginTop = '-10px';
      vfx.style.borderRadius = '50%';
      vfx.style.pointerEvents = 'none';
      vfx.style.zIndex = '9999';
      
      // Random color: blue or red
      const isRed = Math.random() > 0.5;
      vfx.style.backgroundColor = isRed ? '#f87171' : 'var(--color-primary)';
      vfx.style.boxShadow = `0 0 15px ${isRed ? '#dc2626' : '#0891b2'}`;
      
      vfx.animate([
        { transform: 'scale(0.5)', opacity: 1 },
        { transform: 'scale(2)', opacity: 0 }
      ], {
        duration: 300,
        easing: 'ease-out'
      });

      document.body.appendChild(vfx);
      setTimeout(() => {
        vfx.remove();
      }, 300);
    };

    window.addEventListener('click', handleClick);
    return () => window.removeEventListener('click', handleClick);
  }, []);

  return null;
}
