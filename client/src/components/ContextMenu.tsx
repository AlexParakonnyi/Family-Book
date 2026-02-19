import React, { useEffect, useRef } from 'react';
import { Copy, Scissors, Clipboard, Trash2 } from 'lucide-react';

interface ContextMenuProps {
  x: number;
  y: number;
  onClose: () => void;
  onCopy: () => void;
  onCut: () => void;
  onPaste: () => void;
  onDelete: () => void;
  hasCopiedItem: boolean;
}

export const ContextMenu: React.FC<ContextMenuProps> = ({
  x,
  y,
  onClose,
  onCopy,
  onCut,
  onPaste,
  onDelete,
  hasCopiedItem,
}) => {
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        onClose();
      }
    };

    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [onClose]);

  const menuItems = [
    { icon: Copy, label: 'Копировать', onClick: onCopy, disabled: false },
    { icon: Scissors, label: 'Вырезать', onClick: onCut, disabled: false },
    { icon: Clipboard, label: 'Вставить', onClick: onPaste, disabled: !hasCopiedItem },
    { icon: Trash2, label: 'Удалить', onClick: onDelete, disabled: false, danger: true },
  ];

  return (
    <div
      ref={menuRef}
      style={{
        position: 'fixed',
        left: `${x}px`,
        top: `${y}px`,
        background: 'rgba(20, 20, 20, 0.95)',
        backdropFilter: 'blur(20px)',
        borderRadius: '8px',
        padding: '8px',
        minWidth: '180px',
        boxShadow: '0 10px 40px rgba(0, 0, 0, 0.5)',
        border: '1px solid rgba(255, 255, 255, 0.1)',
        zIndex: 1000,
        animation: 'scaleIn 0.15s ease-out',
      }}
    >
      {menuItems.map((item, index) => (
        <button
          key={index}
          onClick={() => {
            if (!item.disabled) {
              item.onClick();
              onClose();
            }
          }}
          disabled={item.disabled}
          style={{
            width: '100%',
            padding: '10px 12px',
            background: 'transparent',
            border: 'none',
            borderRadius: '6px',
            color: item.danger ? '#ff6b6b' : item.disabled ? 'rgba(255, 255, 255, 0.3)' : 'white',
            fontSize: '14px',
            fontWeight: '500',
            cursor: item.disabled ? 'not-allowed' : 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            transition: 'all 0.2s',
            textAlign: 'left',
          }}
          onMouseEnter={(e) => {
            if (!item.disabled) {
              e.currentTarget.style.background = item.danger 
                ? 'rgba(255, 107, 107, 0.1)' 
                : 'rgba(255, 255, 255, 0.1)';
            }
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = 'transparent';
          }}
        >
          <item.icon size={16} />
          {item.label}
        </button>
      ))}
    </div>
  );
};
