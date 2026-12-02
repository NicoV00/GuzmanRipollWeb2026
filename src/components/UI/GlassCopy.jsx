import React, { useEffect, useRef } from 'react';

/* Refracción para navegadores sin SVG en backdrop-filter (Safari, Firefox, iOS).
   Técnica: pintar una COPIA del fondo exactamente debajo del lente y desplazarla
   con `filter: url(#svg)` (la propiedad filter normal sí funciona en todos).
   La interfaz real nunca se filtra, así que sigue siendo interactiva.
   Ref: https://glass.outpacestudios.com/ */

const ROOT_ID = 'scroll-container';
const DROP = '.mobile-glass-nav, .mobile-glass-halo, .mobile-glass-filter, [data-dialkit]';

/* Elimina de la copia lo que en el original es position:fixed (en la copia, el filtro
   crea un bloque de contención y aparecerían en un sitio equivocado). Se recorren
   ambos árboles en paralelo: tienen la misma estructura. */
function stripFixed(original, clone) {
  const a = document.createTreeWalker(original, NodeFilter.SHOW_ELEMENT);
  const b = document.createTreeWalker(clone, NodeFilter.SHOW_ELEMENT);
  const kill = [];
  let na = a.nextNode();
  let nb = b.nextNode();
  while (na && nb) {
    if (getComputedStyle(na).position === 'fixed') kill.push(nb);
    na = a.nextNode();
    nb = b.nextNode();
  }
  kill.forEach((n) => n.remove());
}

export default function GlassCopy({ navRef, active, version }) {
  const innerRef = useRef(null);

  useEffect(() => {
    if (!active) return undefined;
    const inner = innerRef.current;
    if (!inner) return undefined;

    let raf = 0;
    let rebuildTimer = 0;
    let lastT = '';

    const rebuild = () => {
      const root = document.getElementById(ROOT_ID);
      if (!root) return;
      const clone = root.cloneNode(true);
      // primero lo fijo (original y copia aún tienen la misma estructura), luego la barra
      stripFixed(root, clone);
      clone.querySelectorAll(DROP).forEach((n) => n.remove());
      clone.removeAttribute('id');
      clone.setAttribute('aria-hidden', 'true');
      clone.inert = true;
      Object.assign(clone.style, {
        position: 'absolute',
        left: '0',
        top: '0',
        margin: '0',
        width: `${root.getBoundingClientRect().width}px`,
        maxWidth: 'none',
        pointerEvents: 'none',
      });
      inner.replaceChildren(clone);
    };

    const schedule = (delay) => {
      clearTimeout(rebuildTimer);
      rebuildTimer = setTimeout(rebuild, delay);
    };

    const tick = () => {
      const nav = navRef.current;
      const root = document.getElementById(ROOT_ID);
      if (nav && root) {
        const n = nav.getBoundingClientRect();
        const r = root.getBoundingClientRect();
        const t = `translate3d(${(r.left - n.left).toFixed(1)}px, ${(r.top - n.top).toFixed(1)}px, 0)`;
        if (t !== lastT) {
          inner.style.transform = t;
          lastT = t;
        }
      }
      raf = requestAnimationFrame(tick);
    };

    const onScroll = () => schedule(260); // al parar el scroll: refresca lo que se reveló
    const onResize = () => schedule(300);

    schedule(700); // deja que las rutas lazy terminen de pintar
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize);
    window.addEventListener('load', onResize);
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(rebuildTimer);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('load', onResize);
      inner.replaceChildren();
    };
  }, [active, navRef, version]);

  return (
    <div className="mobile-glass-copy" aria-hidden="true">
      <div className="mobile-glass-copy-inner" ref={innerRef} />
    </div>
  );
}
