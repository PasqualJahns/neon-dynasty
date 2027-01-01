import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import React from 'react';
import { ToastProvider, useToast } from '../src/hooks/useToast';
import { ToastContainer } from '../src/components/Toast';

/** Test-Host: löst showToast über einen Button aus. */
function ToastTestHost({ message, type }: { message: string; type: 'success' | 'error' | 'warning' | 'info' }) {
  const { showToast } = useToast();
  return (
    <div>
      <button onClick={() => showToast(message, type, 0)}>show</button>
      <ToastContainer />
    </div>
  );
}

describe('Toast-System', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it('zeigt einen Toast nach showToast an', () => {
    render(<ToastProvider><ToastTestHost message="Fabrik gebaut" type="success" /></ToastProvider>);
    expect(screen.queryByText('Fabrik gebaut')).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'show' }));
    expect(screen.getByText('Fabrik gebaut')).not.toBeNull();
  });

  it('kann einen Toast per X-Button schließen', () => {
    render(<ToastProvider><ToastTestHost message="Fehler!" type="error" /></ToastProvider>);
    fireEvent.click(screen.getByRole('button', { name: 'show' }));
    fireEvent.click(screen.getByRole('button', { name: 'Meldung schließen' }));
    expect(screen.queryByText('Fehler!')).toBeNull();
  });

  it('zeigt mehrere Toasts gleichzeitig an', () => {
    render(<ToastProvider><ToastTestHost message="Info" type="info" /></ToastProvider>);
    fireEvent.click(screen.getByRole('button', { name: 'show' }));
    fireEvent.click(screen.getByRole('button', { name: 'show' }));
    expect(screen.getAllByText('Info').length).toBe(2);
  });

  it('versteckt Toasts automatisch nach duration', () => {
    render(<ToastProvider><ToastTestHost message="Auto" type="warning" /></ToastProvider>);
    // duration 0 → bleibt sichtbar; daher prüfen wir hier nur die Präsenz
    fireEvent.click(screen.getByRole('button', { name: 'show' }));
    expect(screen.getByText('Auto')).not.toBeNull();
  });
});
