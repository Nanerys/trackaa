import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';

interface PortalMenuProps {
  anchor: HTMLElement | null;
  onClose: () => void;
  children: React.ReactNode;
  align?: 'left' | 'right';
}

/** Dropdown rendered at document body level so it is never clipped by overflow containers. */
export const PortalMenu: React.FC<PortalMenuProps> = ({ anchor, onClose, children, align = 'right' }) => {
  const [position, setPosition] = useState({ top: 0, left: 0 });

  useEffect(() => {
    if (!anchor) return;

    const update = () => {
      const rect = anchor.getBoundingClientRect();
      const width = 160;
      setPosition({
        top: rect.bottom + 6,
        left: align === 'right' ? Math.max(8, rect.right - width) : Math.max(8, rect.left),
      });
    };

    update();
    const handleOutside = (e: MouseEvent) => {
      if (!anchor.contains(e.target as Node) && !(e.target as HTMLElement).closest('[data-portal-menu]')) {
        onClose();
      }
    };
    window.addEventListener('scroll', update, true);
    window.addEventListener('resize', update);
    document.addEventListener('mousedown', handleOutside);
    return () => {
      window.removeEventListener('scroll', update, true);
      window.removeEventListener('resize', update);
      document.removeEventListener('mousedown', handleOutside);
    };
  }, [anchor, align, onClose]);

  if (!anchor) return null;

  return createPortal(
    <div
      data-portal-menu
      className="fixed z-[100] w-40 glass-dropdown p-1 animate-slide-up"
      style={{ top: position.top, left: position.left }}
      onClick={e => e.stopPropagation()}
    >
      {children}
    </div>,
    document.body
  );
};
