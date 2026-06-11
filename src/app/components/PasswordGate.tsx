'use client';

import { useState } from 'react';
import styles from './PasswordGate.module.css';

interface Props {
  onSuccess: () => void;
}

export default function PasswordGate({ onSuccess }: Props) {
  const [value, setValue] = useState('');
  const [error, setError] = useState(false);
  const [shaking, setShaking] = useState(false);

  const PASSWORD = 'Carlotta Castro Reyes';

  function normalize(str: string) {
    return str.trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (normalize(value) === normalize(PASSWORD)) {
      setError(false);
      onSuccess();
    } else {
      setError(true);
      setShaking(true);
      setTimeout(() => setShaking(false), 600);
    }
  }

  return (
    <div className={styles.gate}>
      <div className={styles.card}>
        <p className={styles.eyebrow}>Para ti</p>
        <h1 className={styles.title}>¿Quién eres?</h1>
        <p className={styles.hint}>Escribe tu nombre completo para abrir tu regalo</p>

        <form onSubmit={handleSubmit} className={styles.form}>
          <input
            className={`${styles.input} ${shaking ? styles.shake : ''} ${error ? styles.inputError : ''}`}
            type="text"
            value={value}
            onChange={e => { setValue(e.target.value); setError(false); }}
            placeholder="Tu nombre completo"
            autoComplete="off"
            spellCheck={false}
          />
          {error && <p className={styles.errorMsg}>Ese no es tu nombre… inténtalo de nuevo ♡</p>}
          <button type="submit" className={styles.btn}>Abrir →</button>
        </form>
      </div>
    </div>
  );
}