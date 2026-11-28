'use client';

import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';

export type ToastType = 'success' | 'error' | 'info' | 'warning';

export interface ToastItem {
  id: string;
  title: string;
  description?: string;
  type: ToastType;
  action?: { label: string; onClick: () => void };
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
      action,
      duration = 3500,
    }: Omit<ToastItem, 'id'> & { duration?: number }) => {
      const id = Math.random().toString(36).substring(2, 9);
      setToasts((prev) => [...prev, { id, title, description, type, action }]);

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

  // While a sheet is open, everything outside it is inert: unclickable and hidden from screen
  // readers. So the toasts are drawn inside the topmost open sheet, or in the page otherwise.
  const [host, setHost] = useState<HTMLElement | null>(null);
  useEffect(() => {
    const update = () => {
      const open = document.querySelectorAll('dialog[open]');
      setHost((open[open.length - 1] as HTMLElement | undefined) ?? document.body);
    };
    update();
    const observer = new MutationObserver(update);
    observer.observe(document.body, { subtree: true, attributeFilter: ['open'] });
    return () => observer.disconnect();
  }, []);

  const stack = (
    <div className="pointer-events-none fixed inset-x-4 top-20 z-50 flex flex-col gap-2 sm:right-6 sm:left-auto sm:w-96">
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
          {t.action && (
            <button
              type="button"
              onClick={() => {
                removeToast(t.id);
                t.action?.onClick();
              }}
              className="-my-3 min-h-11 shrink-0 px-2 text-xs font-semibold tracking-[0.08em] uppercase underline underline-offset-4"
            >
              {t.action.label}
            </button>
          )}
          <button
            type="button"
            onClick={() => removeToast(t.id)}
            aria-label="Dismiss"
            className="-my-3 -mr-4 grid size-11 shrink-0 place-items-center opacity-70 hover:opacity-100"
          >
            <X size={14} />
          </button>
        </div>
      ))}
    </div>
  );

  return (
    <ToastContext.Provider value={{ toasts, addToast, removeToast, toast }}>
      {children}
      {host && createPortal(stack, host)}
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
