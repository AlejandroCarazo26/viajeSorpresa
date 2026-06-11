'use client';

import { useState } from 'react';
import PasswordGate from './components/PasswordGate';
import RevealPage from './components/RevealPage';

export default function Home() {
  const [authenticated, setAuthenticated] = useState(false);

  return (
    <main>
      {!authenticated ? (
        <PasswordGate onSuccess={() => setAuthenticated(true)} />
      ) : (
        <RevealPage />
      )}
    </main>
  );
}