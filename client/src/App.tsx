import React, { useState } from 'react';
import { HabdGameProvider } from './contexts/HabdGameContext';
import HabdPlayingPage from './pages/habd/HabdPlayingPage';
import type { BoardSize } from '@shared/habd/habdTypes';

export default function App() {
  const [boardSize, setBoardSize] = useState<BoardSize>('board-4');
  const [started, setStarted] = useState(false);

  if (!started) {
    return (
      <div style={{
        width: '100dvw',
        height: '100dvh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 16,
        background: '#0A1628',
        color: '#fff',
        fontFamily: 'system-ui, sans-serif',
      }}>
        <h1 style={{ fontSize: 48, margin: 0 }}>🐪</h1>
        <h2 style={{ margin: 0, fontWeight: 700 }}>HABD</h2>
        <p style={{ color: '#8899AA', margin: 0 }}>Board-Centric Demo</p>

        <div style={{ display: 'flex', gap: 12, marginTop: 20 }}>
          <button
            onClick={() => { setBoardSize('board-4'); setStarted(true); }}
            style={{
              padding: '12px 24px',
              background: '#3B78B8',
              color: '#fff',
              border: 'none',
              borderRadius: 12,
              fontSize: 16,
              fontWeight: 700,
              cursor: 'pointer',
            }}
          >
            لوحة رباعية (4)
          </button>
          <button
            onClick={() => { setBoardSize('board-6'); setStarted(true); }}
            style={{
              padding: '12px 24px',
              background: '#8B5CF6',
              color: '#fff',
              border: 'none',
              borderRadius: 12,
              fontSize: 16,
              fontWeight: 700,
              cursor: 'pointer',
            }}
          >
            لوحة سداسية (6)
          </button>
        </div>
      </div>
    );
  }

  return (
    <HabdGameProvider boardSize={boardSize} isDemo>
      <HabdPlayingPage />
    </HabdGameProvider>
  );
}
