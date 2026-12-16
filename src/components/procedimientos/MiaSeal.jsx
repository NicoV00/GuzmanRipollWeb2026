/* Sello de garantía hecho a medida (estilo sellos de certificación AICPA / ISO): doble anillo,
   texto que recorre el anillo de forma pareja, y centro con nombre, línea y bajada. */
export default function MiaSeal({ id, ring, center, sub }) {
  // línea de base del texto: las mayúsculas miden ~5,2 de alto, así quedan centradas entre los anillos (41 y 58)
  const R = 46.9;
  const C = 2 * Math.PI * R;
  return (
    <svg className="mia-seal" viewBox="0 0 120 120" role="img" aria-label={`${center} ${sub} · ${ring}`}>
      <defs><path id={id} d={`M60,60 m0,-${R} a${R},${R} 0 1,1 0,${2 * R} a${R},${R} 0 1,1 0,-${2 * R}`} /></defs>
      <circle cx="60" cy="60" r="58" fill="none" stroke="currentColor" strokeWidth="1.1" />
      <circle cx="60" cy="60" r="41" fill="none" stroke="currentColor" strokeWidth="0.9" />
      <text fontSize="7.4" fontWeight="600" fill="currentColor">
        <textPath href={`#${id}`} textLength={C * 0.965} lengthAdjust="spacing">{ring}</textPath>
      </text>
      <text x="60" y="58" textAnchor="middle" fontSize="15" fontWeight="600" letterSpacing="-0.3" fill="currentColor">{center}</text>
      <line x1="40" y1="64" x2="80" y2="64" stroke="currentColor" strokeWidth="0.9" />
      <text x="60" y="75" textAnchor="middle" fontSize="7.4" fontWeight="500" letterSpacing="0.9" fill="currentColor">{sub}</text>
    </svg>
  );
}
