'use client';

import styles from './CartaLugar.module.css';

interface Props {
  titulo: string;
  imagen?: string;
  visible: boolean;
  delay?: number;
}

export default function CartaLugar({ titulo, imagen, visible, delay = 0 }: Props) {
  return (
    <div
      className={`${styles.carta} ${visible ? styles.visible : ''}`}
      style={{ transitionDelay: `${delay}ms` }}
    >
      <div className={styles.imagen}>
        {imagen ? (
          <img src={imagen} alt={titulo} />
        ) : (
          <div className={styles.placeholder} />
        )}
      </div>
      <div className={styles.overlay}>
        <span className={styles.titulo}>{titulo}</span>
      </div>
    </div>
  );
}

