import { useEffect, useState } from "react";

/* Guía de columnas para diseñar: Shift + G la muestra u oculta (no se guarda).
   Escritorio: 12 columnas, márgenes de 70px, gutter 20px · tablet: 8 columnas · teléfono: 4 columnas,
   márgenes de 20px y gutter de 16px. No intercepta clics. */
export default function GridOverlay() {
  const [on, setOn] = useState(false);

  useEffect(() => {
    const onKey = (e) => {
      if (!e.shiftKey || e.key.toLowerCase() !== "g" || e.metaKey || e.ctrlKey || e.altKey) return;
      const t = e.target;
      if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
      setOn((v) => !v);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  if (!on) return null;
  return (
    <div className="grid-overlay" aria-hidden="true">
      <style>{`
        .grid-overlay { position: fixed; inset: 0; z-index: 2147482000; pointer-events: none;
          display: grid; grid-template-columns: repeat(12, minmax(0, 1fr)); column-gap: 20px; padding-inline: var(--page-x); }
        .grid-overlay > i { background: rgba(255, 40, 90, 0.07); box-shadow: inset 1px 0 rgba(255, 40, 90, 0.35), inset -1px 0 rgba(255, 40, 90, 0.35); }
        .grid-overlay > b { position: fixed; top: 8px; right: 10px; font: 600 11px/1 Poppins, system-ui, sans-serif;
          color: #fff; background: rgba(255, 40, 90, 0.85); padding: 5px 7px; border-radius: 4px; letter-spacing: 0.02em; }
        @media (max-width: 899.95px) { .grid-overlay { padding-inline: 20px; column-gap: 16px; grid-template-columns: repeat(8, minmax(0, 1fr)); } .grid-overlay > i:nth-of-type(n+9) { display: none; } }
        @media (max-width: 599.95px) { .grid-overlay { grid-template-columns: repeat(4, minmax(0, 1fr)); } .grid-overlay > i:nth-of-type(n+5) { display: none; } }
      `}</style>
      {Array.from({ length: 12 }, (_, i) => <i key={i} />)}
      <b className="go-lbl">Shift+G</b>
    </div>
  );
}
