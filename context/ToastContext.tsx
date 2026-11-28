'use client';

import React, { createContext, useContext, useState, useCallback, useEffect, useRef } from 'react';
import { X } from 'lucide-react';

export type ToastType = 'success' | 'error' | 'info' | 'warning';

export interface ToastItem {
  id: string;
  title: string;
  description?: string;
  type: ToastType;
}

interface ToastContextType {
  toasts: ToastItem[];
  addToast: (toast: Omit<ToastItem, 'id'> & { duration?: number }) => void;
  removeToast: (id: string) => void;
  toast: {
    success: (title: string, description?: string) => void;
    error: (title: string, description?: string) => void;
    info: (title: string, description?: string) => void;
    warning: (title: string, description?: string) => void;
  };
}

const ToastContext = createContext<ToastContextType | undefined>(undefined);

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const addToast = useCallback(
    ({
      title,
      description,
      type = 'info',
      duration = 3500,
    }: Omit<ToastItem, 'id'> & { duration?: number }) => {
      const id = Math.random().toString(36).substring(2, 9);
      setToasts((prev) => [...prev, { id, title, description, type }]);

      if (duration > 0) {
        setTimeout(() => {
          removeToast(id);
        }, duration);
      }
    },
    [removeToast],
  );

  const toast = {
    success: useCallback(
      (title: string, description?: string) => {
        addToast({ title, description, type: 'success' });
      },
      [addToast],
    ),
    error: useCallback(
      (title: string, description?: string) => {
        addToast({ title, description, type: 'error' });
      },
      [addToast],
    ),
    info: useCallback(
      (title: string, description?: string) => {
        addToast({ title, description, type: 'info' });
      },
      [addToast],
    ),
    warning: useCallback(
      (title: string, description?: string) => {
        addToast({ title, description, type: 'warning' });
      },
      [addToast],
    ),
  };

  // An open <dialog> sits in the browser's top layer, above everything shown before it.
  // Re-showing this popover puts the toasts back on top, both when a toast arrives and
  // when a sheet opens while toasts are still on screen.
  const stackRef = useRef<HTMLDivElement>(null);
  const hasToasts = toasts.length > 0;
  useEffect(() => {
    const el = stackRef.current;
    if (!el?.showPopover) return;
    const raise = () => {
      if (el.matches(':popover-open')) el.hidePopover();
      el.showPopover();
    };
    if (!hasToasts) {
      if (el.matches(':popover-open')) el.hidePopover();
      return;
    }
    raise();
    const observer = new MutationObserver((changes) => {
      if (changes.some((c) => c.target instanceof HTMLDialogElement && c.target.open)) raise();
    });
    observer.observe(document.body, { subtree: true, attributeFilter: ['open'] });
    return () => observer.disconnect();
  }, [hasToasts, toasts]);

  return (
    <ToastContext.Provider value={{ toasts, addToast, removeToast, toast }}>
      {children}

      <div
        ref={stackRef}
        popover="manual"
        className="pointer-events-none inset-x-4 top-20 bottom-auto m-0 flex w-auto flex-col gap-2 overflow-visible border-0 bg-transparent p-0 sm:right-6 sm:left-auto sm:w-96"
      >
        {toasts.map((t) => (
          <div
            key={t.id}
            role={t.type === 'error' ? 'alert' : 'status'}
            className={`bg-ink text-paper pointer-events-auto flex items-start justify-between gap-3 px-4 py-3 text-sm ${
              t.type === 'error' || t.type === 'warning' ? 'border-accent border-l-4' : ''
            }`}
          >
            <div>
              <p className="font-semibold">{t.title}</p>
              {t.description && <p className="mt-0.5 opacity-80">{t.description}</p>}
            </div>
            <button
              type="button"
              onClick={() => removeToast(t.id)}
              aria-label="Dismiss"
              className="-mt-1 -mr-2 grid size-8 shrink-0 place-items-center opacity-70 hover:opacity-100"
            >
              <X size={14} />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return context;
}
