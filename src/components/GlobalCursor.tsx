'use client';

import { useState, useEffect } from 'react';

const GlobalCursor = () => {
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [isHoveringElement, setIsHoveringElement] = useState(false);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      setMousePos({ x: e.clientX, y: e.clientY });

      // Obtener el elemento bajo el cursor en tiempo real
      const elementUnderCursor = document.elementFromPoint(e.clientX, e.clientY) as HTMLElement;

      if (!elementUnderCursor) {
        setIsHoveringElement(false);
        return;
      }

      // Solo detectar botones y enlaces
      const isButton = elementUnderCursor.matches('button') ||
                      elementUnderCursor.closest('button') ||
                      elementUnderCursor.matches('a') ||
                      elementUnderCursor.closest('a') ||
                      elementUnderCursor.matches('[role="button"]') ||
                      elementUnderCursor.closest('[role="button"]');

      setIsHoveringElement(isButton);
    };

    window.addEventListener('mousemove', handleMouseMove);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
    };
  }, []);

  return (
    <div
      className={`fixed rounded-full pointer-events-none z-[9999] mix-blend-difference transition-all duration-150 ease-out bg-white ${
        isHoveringElement ? 'w-[100px] h-[100px]' : 'w-[30px] h-[30px]'
      }`}
      style={{
        left: mousePos.x - (isHoveringElement ? 50 : 15),
        top: mousePos.y - (isHoveringElement ? 50 : 15),
      }}
    />
  );
};

export default GlobalCursor;