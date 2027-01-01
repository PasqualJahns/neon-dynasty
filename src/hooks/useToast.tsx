import { createContext, useContext, useReducer, useCallback, ReactNode } from 'react';

export type ToastType = 'success' | 'error' | 'info' | 'warning';

export interface Toast {
  id: number;
  message: string;
  type: ToastType;
  duration?: number;
}

interface ToastState {
  toasts: Toast[];
}

type ToastAction =
  | { type: 'ADD'; payload: Toast }
  | { type: 'REMOVE'; payload: number }
  | { type: 'CLEAR' };

function toastReducer(state: ToastState, action: ToastAction): ToastState {
  switch (action.type) {
    case 'ADD':
      return { toasts: [...state.toasts, action.payload] };
    case 'REMOVE':
      return { toasts: state.toasts.filter((t) => t.id !== action.payload) };
    case 'CLEAR':
      return { toasts: [] };
    default:
      return state;
  }
}

const ToastContext = createContext<{
  toasts: Toast[];
  showToast: (message: string, type: ToastType, duration?: number) => void;
  removeToast: (id: number) => void;
} | null>(null);

let toastId = 0;

export function ToastProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(toastReducer, { toasts: [] });

  const showToast = useCallback(
    (message: string, type: ToastType, duration = 4000) => {
      const id = ++toastId;
      dispatch({ type: 'ADD', payload: { id, message, type, duration } });
      if (duration > 0) {
        setTimeout(() => dispatch({ type: 'REMOVE', payload: id }), duration);
      }
    },
    [],
  );

  const removeToast = useCallback((id: number) => {
    dispatch({ type: 'REMOVE', payload: id });
  }, []);

  return (
    <ToastContext.Provider value={{ toasts: state.toasts, showToast, removeToast }}>
      {children}
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error('useToast muss innerhalb eines ToastProvider verwendet werden.');
  }
  return ctx;
}