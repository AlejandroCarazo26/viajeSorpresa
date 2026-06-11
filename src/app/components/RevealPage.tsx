'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Confetti from './Confetti';
import styles from './RevealPage.module.css';

export default function RevealPage() {
  const [revealed, setRevealed] = useState(false);
  const [confettiActive, setConfettiActive] = useState(false);
  const router = useRouter();

  function handleReveal() {
    setRevealed(true);
    setConfettiActive(true);
  }

  return (
    <div className={styles.page}>
      <Confetti active={confettiActive} />

      <article className={styles.letter}>
        <p className={styles.eyebrow}>Feliz cumpleaños ♡</p>
        <h1 className={styles.greeting}>Bienvenida mi Amor</h1>

        <div className={styles.body}>
          <p>
            Por tu 21 cumpleaños he querido tener un detalle contigo algo más grande
            que tus anteriores cumpleaños o cualquier regalo.
          </p>
          <p>
            Tienes que ahorrar dinero para Florencia y no me parecía propio dejarte
            sin un viaje de verano por ello.
          </p>
          <p className={styles.lead}>Por eso mismo&hellip;</p>
          <p className={styles.buildup}><em>nos vamos de viaje en coche a:</em></p>
        </div>

        <div className={styles.revealArea}>
          {!revealed ? (
            <button className={styles.cover} onClick={handleReveal}>
              <span className={styles.coverInner}>
                <span className={styles.coverIcon}>✦</span>
                <span className={styles.coverText}>Toca para descubrir</span>
                <span className={styles.coverIcon}>✦</span>
              </span>
            </button>
          ) : (
            <div className={styles.destination}>
              <span className={styles.destinationText}>PORTUGAL</span>
              <div className={styles.glow} />
            </div>
          )}
        </div>

        {revealed && (
          <>
            <p className={styles.postReveal}>
              🚗 &nbsp; Tú, yo, la carretera y el Atlántico &nbsp; 🌊
            </p>
            <button
              className={styles.routeBtn}
              onClick={() => router.push('/ruta')}
            >
              Veamos el recorrido →
            </button>
          </>
        )}
      </article>
    </div>
  );
}