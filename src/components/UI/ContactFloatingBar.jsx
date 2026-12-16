import React, { useEffect, useId, useRef, useState } from 'react';
import { Box } from '@mui/material';
import { Link as RouterLink, useLocation } from 'react-router-dom';
import { MessageCircle, Sparkles, X } from 'lucide-react';
import { DialRoot, useDialKit } from 'dialkit';
import 'dialkit/styles.css';
import GlassCopy from './GlassCopy.jsx';
import { GlassFilter, dataUrlToBlobUrl, makeHaloMap, makeLensMap } from './glassMaps.jsx';
import './ContactFloatingBar.css';
import { WHATSAPP_HREF } from "../../lib/contacto";

const navItems = [
  { label: 'Clinica', to: '/clinica' },
  { label: 'Procedimientos', to: '/procedimientos' },
  { label: 'Resultados', to: '/resultados' },
];

/* Tamaños de referencia para los mapas. El filtro los estira al tamaño real
   (preserveAspectRatio none), así que no hace falta que coincidan al pixel. */
const SIZES = {
  closed: { w: 350, h: 64, r: 32 },
  open: { w: 362, h: 266, r: 32 },
};

/* Valores por defecto = los que se ven bien hoy. DialKit los expone como panel:
   [valor, mín, máx, paso]. Con persist:true tus ajustes sobreviven al recargar. */
const buildDial = (collapsed) => ({
  luz: {
    angulo: [112, 0, 360, 1],
    intensidad: [0.8, 0, 1.5, 0.01],
    grosor: [0.8, 0.4, 3, 0.05],
    grosorGris: [0.5, 0.25, 2, 0.05],
    alcance: [1.05, 0.4, 1.6, 0.05],
    rebote: [0.45, 0, 1.5, 0.01],
    bordeOscuro: [0.22, 0, 0.7, 0.01],
    brilloInterior: [0.05, 0, 0.8, 0.01],
  },
  vidrio: {
    _collapsed: collapsed,
    velo: [0.48, 0, 1, 0.01], /* 0.42 de la referencia; 0.48 para que el blanco se lea sobre fotos claras */
    blur: [30, 0, 40, 0.5],
    saturacion: [120, 100, 300, 5],
    brillo: [1, 0.6, 1.4, 0.01],
    relleno: [0.08, 0, 0.9, 0.01],
    volumen: [0.3, 0, 1.6, 0.01],
    color: '#808080',
    tinta: '#ffffff',
  },
  refraccion: {
    _collapsed: collapsed,
    lente: [30, 0, 100, 1],
    biselLente: [20, 6, 48, 1],
    aberracion: [0.02, 0, 0.4, 0.01],
    halo: [6, 0, 40, 0.5],
    anchoHalo: [18, 0, 28, 1],
  },
});
const hexToRgb = (hex) => {
  const h = String(hex || '').replace('#', '');
  if (h.length !== 6) return '34, 40, 54';
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)).join(', ');
};
const DIAL_COLLAPSED = buildDial(true);
const DIAL_OPEN = buildDial(false);

/* Valores por defecto del panel (los arrays [valor, mín, máx, paso] -> valor) */
const dialDefaults = (cfg) =>
  Object.fromEntries(
    Object.entries(cfg).map(([section, controls]) => [
      section,
      Object.fromEntries(
        Object.entries(controls)
          .filter(([key]) => key !== '_collapsed')
          .map(([key, v]) => [key, Array.isArray(v) ? v[0] : v]),
      ),
    ]),
  );
const DIAL_DEFAULTS = dialDefaults(DIAL_OPEN);

/* embedded: dentro de /glass-lab (siempre visible, sin lógica de scroll).
   preset: valores fijos por sección que sustituyen al panel (para comparar variantes). */
export default function ContactFloatingBar({ embedded = false, preset = null }) {
  const location = useLocation();
  const uid = useId().replace(/:/g, '');
  const [isVisible, setIsVisible] = useState(false);
  const [isPanelOpen, setIsPanelOpen] = useState(false);
  const [maps, setMaps] = useState(null);
  /* backdrop-filter:url(#svg) solo existe en Chromium. Si no hay soporte, la regla
     entera sería inválida y se perdería también el blur: por eso se detecta. */
  const navRef = useRef(null);
  /* Modo: 'backdrop' (Chromium: backdrop-filter con SVG), 'copy' (Safari/Firefox/iOS:
     copia del fondo + filter), 'blur' (solo vidrio sin refracción).
     Forzable con ?glass=backdrop|copy|blur para probar. */
  const [mode, setMode] = useState('blur');
  useEffect(() => {
    const forced = new URLSearchParams(window.location.search).get('glass');
    if (['backdrop', 'copy', 'blur'].includes(forced)) {
      setMode(forced);
      return;
    }
    /* Se detecta el MOTOR, no el user-agent: el modo dispositivo de DevTools (y los
       navegadores Chromium en Android) emulan un iPhone en el UA pero siguen siendo
       Chromium y sí soportan el SVG en backdrop-filter. Safari/iOS: vendor "Apple". */
    const chromium =
      typeof CSS !== 'undefined' &&
      CSS.supports('backdrop-filter', 'url(#a) blur(2px)') &&
      (typeof window.chrome === 'object' || navigator.vendor === 'Google Inc.');
    /* Safari/iOS y Firefox: vidrio plano y opaco ('blur'). La copia del fondo se veía
       lechosa, saltaba de tamaño al montar y fallaba al interactuar en Safari. */
    setMode(chromium ? 'backdrop' : 'blur');
  }, []);
  const dial = useDialKit('Glass bar', embedded ? DIAL_OPEN : DIAL_COLLAPSED, {
    id: 'glass-bar-v11-ios',
    persist: true,
    defaultCollapsed: !embedded,
  });
  const merged = preset
    ? Object.fromEntries(Object.keys(DIAL_DEFAULTS).map((k) => [k, { ...DIAL_DEFAULTS[k], ...(preset[k] || {}) }]))
    : dial;
  const { luz, vidrio, refraccion } = merged;

  const isContacto = location.pathname === '/contacto';
  const primaryLabel = isContacto ? 'Ver procedimientos' : 'Agendar consulta';
  const primaryLink = isContacto ? '/procedimientos' : '/contacto';

  useEffect(() => {
    if (embedded) {
      setIsVisible(true);
      return undefined;
    }
    const handleScroll = () => {
      const footerElement = document.querySelector('footer');
      const isPastThreshold = isContacto || window.scrollY > 100;

      if (!footerElement) {
        setIsVisible(isPastThreshold);
        return;
      }

      const footerRect = footerElement.getBoundingClientRect();
      setIsVisible(isPastThreshold && footerRect.top >= window.innerHeight);
    };

    const timer = setTimeout(handleScroll, 100);
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleScroll);

    return () => {
      clearTimeout(timer);
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleScroll);
    };
  }, [isContacto, embedded]);

  useEffect(() => {
    setIsPanelOpen(false);
  }, [location.pathname]);

  /* Mapas una sola vez por estado (cerrado/abierto): nada se recalcula durante
     el morph, así abrir/cerrar repetidamente no genera trabajo ni parpadeos.
     Solo se regeneran si cambias bisel/ancho del halo en el panel (con debounce). */
  const { biselLente, anchoHalo } = refraccion;
  useEffect(() => {
    if (mode === 'blur') return undefined;
    let cancelled = false;
    const created = [];
    const timer = setTimeout(async () => {
      const next = {};
      for (const state of ['closed', 'open']) {
        let lens = makeLensMap(SIZES[state], { bezel: biselLente, n: 1.5 });
        let halo = mode === 'backdrop' ? makeHaloMap(SIZES[state], anchoHalo) : '';
        if (mode === 'copy') {
          lens = await dataUrlToBlobUrl(lens);
          created.push(lens);
        }
        next[state] = { lens, halo };
      }
      if (!cancelled) setMaps(next);
    }, 120);
    return () => {
      cancelled = true;
      clearTimeout(timer);
      created.forEach((u) => URL.revokeObjectURL(u));
    };
  }, [biselLente, anchoHalo, mode]);

  /* El ángulo de la luz mueve el degradado del especular y el desfase de las
     sombras interiores (dirección del gradiente = (sin a, -cos a)). */
  const rad = (luz.angulo * Math.PI) / 180;
  const lightVars = {
    '--la': `${luz.angulo}deg`,
    '--lx': `${(Math.sin(rad) * 2.1).toFixed(2)}px`,
    '--ly': `${(-Math.cos(rad) * 2.1).toFixed(2)}px`,
    '--spec-a': luz.intensidad,
    '--spec-w': `${luz.grosor}px`,
    '--grey-w': `${luz.grosorGris}px`,
    '--reach': luz.alcance,
    '--bounce': luz.rebote,
    '--edge-a': luz.bordeOscuro,
    '--glow-a': luz.brilloInterior,
    '--tint': vidrio.velo,
    '--blur': `${vidrio.blur}px`,
    '--sat': `${vidrio.saturacion}%`,
    '--bri': vidrio.brillo,
    '--puff': vidrio.volumen,
    '--pill-1': `rgba(255, 255, 255, ${vidrio.relleno})`,
    '--pill-2': `rgba(255, 255, 255, ${(vidrio.relleno * 0.55).toFixed(3)})`,
    '--glass-ink': vidrio.tinta,
    '--glass-rgb': hexToRgb(vidrio.color),
    '--halo': `${anchoHalo}px`,
  };

  const state = isPanelOpen ? 'open' : 'closed';
  const refractOn = Boolean(maps) && mode !== 'blur';
  const refractAttr = refractOn ? mode : 'false';
  const glassStyle = {
    ...lightVars,
    ...(refractOn && mode === 'backdrop' ? { '--glass-f': `url(#cfb-lens-${uid}-${state})`, '--halo-f': `url(#cfb-halo-${uid}-${state})` } : null),
    ...(refractOn && mode === 'copy' ? { '--copy-f': `url(#cfb-lens-${uid}-${state})` } : null),
  };

  return (
    <>
      {refractOn && (
        <svg className="mobile-glass-filter" aria-hidden="true" focusable="false">
          <defs>
            {['closed', 'open'].map((s) => (
              <React.Fragment key={s}>
                <GlassFilter id={`cfb-lens-${uid}-${s}`} href={maps[s].lens} scale={refraccion.lente} ca={refraccion.aberracion} single={mode === 'copy'} />
                {mode === 'backdrop' && (
                  <GlassFilter id={`cfb-halo-${uid}-${s}`} href={maps[s].halo} scale={refraccion.halo} ca={0} />
                )}
              </React.Fragment>
            ))}
          </defs>
        </svg>
      )}

      <div
        className="mobile-glass-halo"
        aria-hidden="true"
        data-open={isPanelOpen ? 'true' : 'false'}
        data-visible={isVisible ? 'true' : 'false'}
        data-embedded={embedded ? 'true' : undefined}
        data-refract={refractAttr}
        style={glassStyle}
      />

      <Box
        component="nav"
        aria-label="Navegacion rapida"
        data-open={isPanelOpen ? 'true' : 'false'}
        data-visible={isVisible ? 'true' : 'false'}
        className="mobile-glass-nav"
        ref={navRef}
        data-embedded={embedded ? 'true' : undefined}
        data-refract={refractAttr}
        style={glassStyle}
      >
        {refractOn && mode === 'copy' && (
          <>
            <GlassCopy navRef={navRef} active={isVisible} version={location.pathname} />
            <div className="mobile-glass-tint" aria-hidden="true" />
          </>
        )}
        <div className="mobile-glass-rim" aria-hidden="true" />

        <div className="mobile-glass-compact" aria-hidden={isPanelOpen}>
          <RouterLink className="mobile-glass-pill mobile-glass-primary" to={primaryLink} tabIndex={isPanelOpen ? -1 : 0}>
            {primaryLabel}
          </RouterLink>

          <a
            className="mobile-glass-pill mobile-glass-icon"
            href={WHATSAPP_HREF}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Escribir por WhatsApp"
            tabIndex={isPanelOpen ? -1 : 0}
          >
            <MessageCircle size={22} strokeWidth={2} />
          </a>

          <button
            className="mobile-glass-pill mobile-glass-icon"
            type="button"
            aria-label="Abrir menu rapido"
            aria-expanded={isPanelOpen}
            onClick={() => setIsPanelOpen(true)}
            tabIndex={isPanelOpen ? -1 : 0}
          >
            <Sparkles size={21} strokeWidth={2} />
          </button>
        </div>

        <div className="mobile-glass-expanded" aria-hidden={!isPanelOpen}>
          <div className="mobile-glass-list">
            <RouterLink className="mobile-glass-row mobile-glass-row-main" style={{ '--i': 0 }} to={primaryLink} tabIndex={isPanelOpen ? 0 : -1}>
              {primaryLabel}
            </RouterLink>
            {navItems.map((item, index) => (
              <RouterLink
                key={item.to}
                className="mobile-glass-row"
                style={{ '--i': index + 1 }}
                to={item.to}
                tabIndex={isPanelOpen ? 0 : -1}
              >
                {item.label}
              </RouterLink>
            ))}
          </div>

          <div className="mobile-glass-actions">
            <a
              className="mobile-glass-pill mobile-glass-wa"
              href={WHATSAPP_HREF}
              target="_blank"
              rel="noopener noreferrer"
              tabIndex={isPanelOpen ? 0 : -1}
            >
              WhatsApp
            </a>
            <button
              className="mobile-glass-pill mobile-glass-icon"
              type="button"
              onClick={() => setIsPanelOpen(false)}
              aria-label="Cerrar"
              tabIndex={isPanelOpen ? 0 : -1}
            >
              <X size={20} strokeWidth={2.2} />
            </button>
          </div>
        </div>
      </Box>

      {/* Panel de ajuste en vivo; en producción solo con ?dial en la URL */}
      {/* panel de ajustes: solo con ?dial en la URL (también en local) */}
      {!preset && typeof window !== 'undefined' && window.location.search.includes('dial') && <DialRoot position={embedded ? 'top-right' : 'bottom-left'} productionEnabled={typeof window !== 'undefined' && window.location.search.includes('dial')} />}
    </>
  );
}
