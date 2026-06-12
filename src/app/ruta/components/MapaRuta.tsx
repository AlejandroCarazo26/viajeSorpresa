'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import CartaLugar from './CartaLugar';
import styles from './MapaRuta.module.css';

// ── Proyección geográfica → SVG (viewBox 0 0 800 700) ──
function geoToSVG(lat: number, lng: number): [number, number] {
  const x = ((lng - (-9.6)) / (3.3 - (-9.6))) * 800;
  const y = ((43.8 - lat) / (43.8 - 36.0)) * 700;
  return [x, y];
}

const MADRID = geoToSVG(40.416, -3.703);
const LISBOA = geoToSVG(38.717, -9.139);

const RUTA_PUNTOS: [number, number][] = [
  MADRID,
  geoToSVG(40.38, -4.00),
  geoToSVG(40.31, -4.50),
  geoToSVG(40.25, -5.00),
  geoToSVG(39.96, -5.66),
  geoToSVG(39.47, -6.37),
  geoToSVG(39.10, -7.10),
  geoToSVG(38.88, -7.49),
  geoToSVG(38.85, -7.80),
  geoToSVG(38.78, -8.50),
  geoToSVG(38.72, -8.90),
  LISBOA,
];

const CIUDADES_ALGARVE = [
  { nombre: 'Lagos',     lat: 37.100, lng: -8.673, imagen: '' },
  { nombre: 'Portimão',  lat: 37.136, lng: -8.538, imagen: '' },
  { nombre: 'Carvoeiro', lat: 37.094, lng: -8.468, imagen: '' },
  { nombre: 'Albufeira', lat: 37.089, lng: -8.251, imagen: '' },
  { nombre: 'Faro',      lat: 37.019, lng: -7.930, imagen: '' },
];

const LUGARES_LISBOA = [
  { nombre: 'Alfama',                     imagen: '/lugares/Alfama.jpg' },
  { nombre: 'Castillo de San Jorge ',     imagen: '/lugares/CasteloSanJorge.jpg' },
  { nombre: 'Vistas de Lisboa',   imagen: '/lugares/Lisboa1.jpg' },
  { nombre: 'Maat Museum', imagen: '/lugares/MaatMuseum.jpg' },
];
function buildPath(puntos: [number, number][]): string {
  return puntos.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' ');
}

function pathLength(puntos: [number, number][]): number {
  let total = 0;
  for (let i = 1; i < puntos.length; i++) {
    const dx = puntos[i][0] - puntos[i - 1][0];
    const dy = puntos[i][1] - puntos[i - 1][1];
    total += Math.sqrt(dx * dx + dy * dy);
  }
  return total;
}

const RUTA_D   = buildPath(RUTA_PUNTOS);
const RUTA_LEN = pathLength(RUTA_PUNTOS);

// Fases de scroll
const FASE_LINEA_FIN    = 0.28;
const FASE_ZOOM_IN_INI  = 0.28;
const FASE_ZOOM_IN_FIN  = 0.42;
const FASE_CARTAS_LIS_INI = 0.40;
const FASE_CARTAS_LIS_FIN = 0.65;
const FASE_ZOOM_OUT_INI = 0.62;
const FASE_ZOOM_OUT_FIN = 0.76;
const FASE_CARTAS_ALG_INI = 0.80;

const ZOOM_LISBOA  = 3.4;
const ZOOM_ALGARVE = 2.6;

function easeInOut(t: number) {
  return t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t;
}

// Convierte coordenada SVG (0–800, 0–700) a posición en pantalla
// teniendo en cuenta el zoom y translate actuales del mapZoom
function svgToScreen(
  svgX: number,
  svgY: number,
  containerW: number,
  containerH: number,
  scale: number,
  txPct: number,  // translate en % (del elemento escalado)
  tyPct: number,
): { left: number; top: number } {
  // Posición normalizada en el SVG (0–1)
  const normX = svgX / 800;
  const normY = svgY / 700;

  // Posición en píxeles dentro del contenedor sin zoom
  const baseX = normX * containerW;
  const baseY = normY * containerH;

  // Centro del contenedor
  const cx = containerW / 2;
  const cy = containerH / 2;

  // Aplicar scale desde el centro + translate
  const screenX = cx + (baseX - cx) * scale + (txPct / 100) * containerW;
  const screenY = cy + (baseY - cy) * scale + (tyPct / 100) * containerH;

  return { left: screenX, top: screenY };
}

export default function MapaRuta() {
  const scrollRef    = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [progress, setProgress]   = useState(0);
  const [containerSize, setContainerSize] = useState({ w: 800, h: 600 });

  // Medir el contenedor del mapa
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => {
      setContainerSize({ w: e.contentRect.width, h: e.contentRect.height });
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    function onScroll() {
      const max = el!.scrollHeight - el!.clientHeight;
      setProgress(max > 0 ? el!.scrollTop / max : 0);
    }
    el.addEventListener('scroll', onScroll, { passive: true });
    return () => el.removeEventListener('scroll', onScroll);
  }, []);

  // ── Calcular zoom ──
  const lineProgress = Math.min(1, progress / FASE_LINEA_FIN);
  const dashOffset   = RUTA_LEN * (1 - lineProgress);

  // Translate destino Lisboa (en % del contenedor)
  const lisTx = -(LISBOA[0] / 800 - 0.5) * 100 * ZOOM_LISBOA;
  const lisTy = -(LISBOA[1] / 700 - 0.5) * 100 * ZOOM_LISBOA;

  // Translate destino Algarve
  const algCx = geoToSVG(37.1, -8.3);
  const algTx = -(algCx[0] / 800 - 0.5) * 100 * ZOOM_ALGARVE;
  const algTy = -(algCx[1] / 700 - 0.5) * 100 * ZOOM_ALGARVE;

  let scale = 1, txPct = 0, tyPct = 0;

  if (progress >= FASE_ZOOM_OUT_INI) {
    const t = easeInOut(Math.min(1, (progress - FASE_ZOOM_OUT_INI) / (FASE_ZOOM_OUT_FIN - FASE_ZOOM_OUT_INI)));
    scale = ZOOM_LISBOA + (ZOOM_ALGARVE - ZOOM_LISBOA) * t;
    txPct = lisTx + (algTx - lisTx) * t;
    tyPct = lisTy + (algTy - lisTy) * t;
  } else if (progress >= FASE_ZOOM_IN_INI) {
    const t = easeInOut(Math.min(1, (progress - FASE_ZOOM_IN_INI) / (FASE_ZOOM_IN_FIN - FASE_ZOOM_IN_INI)));
    scale = 1 + (ZOOM_LISBOA - 1) * t;
    txPct = lisTx * t;
    tyPct = lisTy * t;
  }

  const cartasLisboaVisible = progress >= FASE_CARTAS_LIS_INI && progress < FASE_CARTAS_LIS_FIN;
  const cartasAlgarveVisible = progress >= FASE_CARTAS_ALG_INI;

  // Posición Lisboa en pantalla
  const lisboaScreen = svgToScreen(
    LISBOA[0], LISBOA[1],
    containerSize.w, containerSize.h,
    scale, txPct, tyPct,
  );

  // Punto del coche
  const cocheIdx = Math.min(
    Math.floor(lineProgress * (RUTA_PUNTOS.length - 1)),
    RUTA_PUNTOS.length - 1,
  );
  const cochePos = RUTA_PUNTOS[cocheIdx];

  return (
    <div className={styles.wrapper} ref={scrollRef}>
      <div className={styles.scrollSpace} />

      <div className={styles.stickyMap}>
        <div className={styles.header}>
          <p className={styles.headerEyebrow}>El recorrido</p>
          <h2 className={styles.headerTitle}>Madrid → Portugal</h2>
        </div>

        {/* Contenedor del mapa */}
        <div className={styles.mapContainer} ref={containerRef}>

          {/* Capa de zoom — solo el SVG se escala */}
          <div
            className={styles.mapZoom}
            style={{
              transform: `scale(${scale}) translate(${txPct / scale}%, ${tyPct / scale}%)`,
            }}
          >
            <svg viewBox="0 0 800 700" className={styles.svgMap} xmlns="http://www.w3.org/2000/svg">
              <PeninsulaSVG />

              <path
                d={RUTA_D}
                fill="none"
                stroke="#A67C3A"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeDasharray={RUTA_LEN}
                strokeDashoffset={dashOffset}
                className={styles.rutaPath}
              />

              {lineProgress > 0.02 && lineProgress < 0.99 && (
                <circle cx={cochePos[0]} cy={cochePos[1]} r="5" fill="#2C2420" stroke="#A67C3A" strokeWidth="2" />
              )}

              <CiudadMarcador x={MADRID[0]} y={MADRID[1]} label="Madrid" lado="derecha" />

              {lineProgress > 0.95 && (
                <CiudadMarcador x={LISBOA[0]} y={LISBOA[1]} label="Lisboa" lado="izquierda" />
              )}

              {CIUDADES_ALGARVE.map((c) => {
                const [cx, cy] = geoToSVG(c.lat, c.lng);
                return (
                  <g key={c.nombre}>
                    <circle cx={cx} cy={cy} r="4" fill="#C4846B"
                      opacity={progress >= 0.70 ? 1 : 0}
                      style={{ transition: 'opacity 0.5s ease' }}
                    />
                  </g>
                );
              })}
            </svg>
          </div>

          {/* Overlay de cartas — NO dentro del mapZoom, no le afecta el zoom */}
          <div className={styles.cartasOverlay}>

            {/* Cartas Lisboa */}
            {cartasLisboaVisible && (
              <div
                className={styles.cartasGroup}
                style={{
                  left: lisboaScreen.left,
                  top:  lisboaScreen.top,
                }}
              >
                {LUGARES_LISBOA.map((lugar, i) => (
                  <CartaLugar
                    key={lugar.nombre}
                    titulo={lugar.nombre}
                    imagen={lugar.imagen || undefined}
                    visible={cartasLisboaVisible}
                    delay={i * 120}
                  />
                ))}
              </div>
            )}

            {/* Cartas Algarve — una por ciudad */}
            {CIUDADES_ALGARVE.map((ciudad, ci) => {
              const [svgX, svgY] = geoToSVG(ciudad.lat, ciudad.lng);
              const pos = svgToScreen(svgX, svgY, containerSize.w, containerSize.h, scale, txPct, tyPct);
              return (
                <div
                  key={ciudad.nombre}
                  className={styles.cartaAlgarve}
                  style={{ left: pos.left, top: pos.top }}
                >
                  <CartaLugar
                    titulo={ciudad.nombre}
                    imagen={ciudad.imagen || undefined}
                    visible={cartasAlgarveVisible}
                    delay={ci * 150}
                  />
                </div>
              );
            })}
          </div>
        </div>

        <p className={styles.scrollHint} style={{ opacity: progress < 0.05 ? 1 : 0 }}>
          Haz scroll para seguir la ruta ↓
        </p>
      </div>
    </div>
  );
}

// ── Marcador ciudad con pill de fondo para legibilidad ──
function CiudadMarcador({ x, y, label, lado }: {
  x: number; y: number; label: string; lado: 'derecha' | 'izquierda';
}) {
  const offsetX = lado === 'derecha' ? 14 : -14;
  const anchor  = lado === 'derecha' ? 'start' : 'end';
  const pillW   = label.length * 6.5 + 12;
  const pillX   = lado === 'derecha' ? x + offsetX - 4 : x + offsetX - pillW + 4;

  return (
    <g>
      <circle cx={x} cy={y} r="5"  fill="#A67C3A" />
      <circle cx={x} cy={y} r="10" fill="none" stroke="#A67C3A" strokeWidth="1" opacity="0.3" />
      {/* Pill de fondo para el texto */}
      <rect
        x={pillX} y={y - 10}
        width={pillW} height={16}
        rx="4"
        fill="rgba(250,247,242,0.88)"
      />
      <text
        x={x + offsetX}
        y={y + 4}
        textAnchor={anchor}
        fill="#2C2420"
        fontSize="10"
        fontFamily="Georgia, serif"
        fontWeight="600"
        letterSpacing="0.04em"
      >
        {label}
      </text>
    </g>
  );
}

// ── Silueta SVG de la península ──
function PeninsulaSVG() {
  const peninsula = `
    M 395,28 C 420,25 460,28 490,35 C 530,44 570,52 605,68
    C 635,82 658,100 672,122 C 685,142 690,165 695,188
    C 700,212 702,236 698,258 C 693,282 680,302 668,322
    C 655,343 640,362 628,382 C 616,402 606,424 598,446
    C 590,468 586,492 580,514 C 573,537 562,558 548,576
    C 534,594 516,608 496,618 C 476,628 454,634 432,638
    C 410,642 388,642 366,638 C 344,634 322,626 302,614
    C 282,602 264,586 250,568 C 236,550 226,530 218,508
    C 210,487 205,464 198,442 C 191,420 182,398 170,378
    C 158,358 143,340 130,320 C 117,300 106,278 100,255
    C 94,232 94,208 98,185 C 102,162 110,140 122,120
    C 134,100 150,82 170,68 C 190,54 214,44 240,37
    C 266,30 294,27 322,26 C 350,25 372,28 395,28 Z
  `;
  const portugal = `
    M 198,185 C 194,205 192,228 194,250 C 196,272 202,294 210,314
    C 218,334 228,352 236,372 C 244,392 250,414 254,436
    C 258,458 260,480 258,502 C 256,524 250,544 240,562
    C 228,580 212,595 198,608 C 184,621 168,630 152,636
    C 136,642 120,644 106,642 C 106,642 96,610 92,580
    C 88,550 90,518 94,488 C 98,458 104,428 108,398
    C 112,368 114,338 114,308 C 114,278 112,248 112,218
    C 112,200 114,182 118,165 C 130,148 148,136 168,128
    C 184,145 194,165 198,185 Z
  `;

  return (
    <g>
      <path d={peninsula} fill="rgba(44,36,32,0.07)" stroke="rgba(44,36,32,0.20)" strokeWidth="1" />
      <path d={portugal}  fill="rgba(166,124,58,0.12)" stroke="rgba(166,124,58,0.35)" strokeWidth="1.2" />
    </g>
  );
}