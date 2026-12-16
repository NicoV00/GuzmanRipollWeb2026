import { Box, useMediaQuery } from "@mui/material";
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
// eslint-disable-next-line no-unused-vars -- motion se usa como <motion.x> (el config no tiene jsx-uses-vars)
import { AnimatePresence, motion, useInView, useReducedMotion } from "framer-motion";
import { Play } from "lucide-react";

// Ilustraciones de la seccion "Resultados" (CTAhome).
// Lenguaje tomado de accessgrid.com (seccion oscura): gris monocromo sobre el fondo,
// bordes de 0.75px, entradas con blur que se asientan, snaps "lentos al salir, rapidos al
// cruzar, largos al asentarse", contornos que se dibujan una vez y nombres que se
// decodifican de ░▒▓ a ascii y a letras. Contenido: datos reales del sitio.

const EASE = [0.23, 1, 0.32, 1];
const SNAP = [0.8, 0, 0.15, 1];
const WHITE = "#FFFFFF";
const G300 = "#B8B9C1";
const G400 = "#92939E";
const LINE = "rgba(255,255,255,0.10)";

// Corre `length` pasos cada `every` ms, solo con el panel en pantalla y sin reduced motion.
function useCycle(ref, length, every) {
  const inView = useInView(ref, { margin: "-15% 0px" });
  const reduce = useReducedMotion();
  const [step, setStep] = useState(0);
  useEffect(() => {
    if (!inView || reduce) return;
    const id = setInterval(() => setStep((s) => (s + 1) % length), every);
    return () => clearInterval(id);
  }, [inView, reduce, length, every]);
  return { step, inView, reduce };
}

export function IllustrationPanel({ children, onClick, sx }) {
  return (
    <Box
      className="illu-panel"
      onClick={onClick}
      sx={{
        position: "relative",
        width: "100%",
        height: { xs: "260px", md: "310px" },
        borderRadius: "6px",
        overflow: "hidden",
        backgroundColor: "rgba(8,10,18,0.42)",
        border: `0.75px solid ${LINE}`,
        isolation: "isolate",
        fontFamily: "Poppins, sans-serif",
        ...sx,
      }}
    >
      {children}
    </Box>
  );
}

/* ───────────── Texto que se decodifica ─────────────
   Cada caracter ocupa el ancho de su letra (copia invisible debajo), asi los
   reemplazos nunca corren la linea. Modos: "jumble" (solo ░▒▓ titilando),
   "sweep" (el nombre aparece de izquierda a derecha) y "still". */
const RAMP = ".:-=+*#%@";
const JUMBLE = "░▒▓";
const pick = (set) => set[Math.floor(Math.random() * set.length)];

function cellsFor(text, front, band, prev, reroll) {
  const len = text.length;
  return [...text].map((ch, i) => {
    const p = prev[i] || {};
    if (ch === " ") return { t: " ", cls: "" };
    const depth = (front - (i + 0.5) / len) / band;
    if (depth < 0) {
      const keep = p.j && !(reroll && Math.random() < 0.35);
      const j = keep ? p.j : pick(JUMBLE);
      return { t: j, j, o: keep ? p.o : 0.2 + Math.random() * 0.7, cls: "j" };
    }
    if (depth < 1) {
      const g = RAMP[Math.min(RAMP.length - 1, Math.floor(depth * RAMP.length * (0.55 + Math.random() * 0.7)))];
      return { t: g, j: p.j, o: p.o, cls: "g" };
    }
    return { t: ch, j: p.j, o: p.o, cls: "l", glow: Math.max(0, 1 - (depth - 1) * 2.5) };
  });
}

export function DecodeText({ text, mode = "still", paused = false, delay = 0, sweep = 760, band = 0.4, sx }) {
  const reduce = useReducedMotion();
  const [cells, setCells] = useState(() => cellsFor(text, mode === "jumble" ? -1 : 99, band, [], true));

  useEffect(() => {
    if (reduce || mode === "still") {
      setCells((prev) => cellsFor(text, mode === "jumble" ? -1 : 99, band, prev, false));
      return;
    }
    if (mode === "jumble") {
      setCells((prev) => cellsFor(text, -1, band, prev, false));
      if (paused) return;
      const id = setInterval(() => setCells((prev) => cellsFor(text, -1, band, prev, true)), 70);
      return () => clearInterval(id);
    }
    // sweep
    let raf;
    const t0 = performance.now() + delay;
    const loop = (now) => {
      const p = (now - t0) / sweep;
      if (p >= 1) return setCells((prev) => cellsFor(text, 99, band, prev, false));
      setCells((prev) => cellsFor(text, p < 0 ? -1 : p * (1 + band), band, prev, true));
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [text, mode, paused, delay, sweep, band, reduce]);

  return (
    <Box component="span" aria-label={text} sx={{ display: "inline-block", whiteSpace: "nowrap", ...sx }}>
      {[...text].map((ch, i) => {
        const c = cells[i] || { t: ch, cls: "l" };
        const mono = c.cls === "j" || c.cls === "g";
        return (
          <Box key={i} component="span" aria-hidden="true" sx={{ position: "relative", display: "inline-block" }}>
            <span style={{ visibility: "hidden" }}>{ch === " " ? " " : ch}</span>
            <span
              style={{
                position: "absolute",
                left: 0,
                right: 0,
                top: 0,
                textAlign: "center",
                fontFamily: mono ? 'ui-monospace, "SF Mono", Menlo, Consolas, monospace' : undefined,
                fontSize: mono ? "0.87em" : undefined,
                color: c.cls === "g" ? G300 : undefined,
                opacity: c.cls === "j" ? c.o : 1,
                textShadow:
                  c.cls === "g"
                    ? "0 0 4px rgba(255,255,255,0.3)"
                    : c.glow
                      ? `0 0 ${c.glow * 5}px rgba(255,255,255,${c.glow * 0.4})`
                      : undefined,
              }}
            >
              {c.t}
            </span>
          </Box>
        );
      })}
    </Box>
  );
}

/* ───────────── Iconos custom (sin marco) ───────────── */
const iconProps = {
  width: 26,
  height: 26,
  viewBox: "0 0 26 26",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.3,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  "aria-hidden": true,
};

// Trazos del sello animado de la ilustración "Confianza" (se dibujan uno por uno)
const SEAL_PATHS = [
  "M9.2 15.8 7.6 22.5l2.9-1.4 1.6 2.4 1-6.4M16.8 15.8l1.6 6.7-2.9-1.4-1.6 2.4",
  "M13 4a6.5 6.5 0 1 1 0 13 6.5 6.5 0 0 1 0-13Z",
  "M13 6.5a4 4 0 1 1 0 8 4 4 0 0 1 0-8Z",
];

/* Set de íconos propio, dibujado sobre una grilla de 24px: trazo 1.25, puntas redondas,
   un solo peso y los detalles secundarios al 45% para dar profundidad sin sumar líneas. */
const ico = {
  width: 24,
  height: 24,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.25,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  "aria-hidden": true,
};

// Confianza: medalla con tilde (aval, trayectoria)
export const IconSeal = () => (
  <svg {...ico}>
    <circle cx="12" cy="9.25" r="6.25" />
    <path d="m9.4 9.4 1.75 1.75L14.6 7.7" />
    <path d="M8.6 14.6 7.6 20.5l4.4-2.1 4.4 2.1-1-5.9" opacity=".45" />
  </svg>
);

// Simulación: modelo 3D (esfera de malla) dentro de un encuadre de escaneo
export const IconScanTorso = () => (
  <svg {...ico}>
    <path d="M3.5 8V5.5a2 2 0 0 1 2-2H8M16 3.5h2.5a2 2 0 0 1 2 2V8M20.5 16v2.5a2 2 0 0 1-2 2H16M8 20.5H5.5a2 2 0 0 1-2-2V16" />
    <circle cx="12" cy="12" r="4.75" />
    <ellipse cx="12" cy="12" rx="4.75" ry="1.75" opacity=".45" />
    <ellipse cx="12" cy="12" rx="1.75" ry="4.75" opacity=".45" />
  </svg>
);

// Tecnología: foco de precisión (anillos concéntricos y mira)
export const IconLayers = () => (
  <svg {...ico}>
    <circle cx="12" cy="12" r="8.5" strokeDasharray="1.6 2.4" opacity=".45" />
    <circle cx="12" cy="12" r="5" />
    <circle cx="12" cy="12" r="1.5" fill="currentColor" stroke="none" />
    <path d="M12 1.75v3M12 19.25v3M1.75 12h3M19.25 12h3" />
  </svg>
);

// Recuperación: curva de evolución que sube y se asienta
export const IconRecovery = () => (
  <svg {...ico}>
    <path d="M3.5 20.5h17" opacity=".45" />
    <path d="M3.5 17c3.2 0 4.1-5 7.6-5 2.6 0 3.3 1.6 5.2 1.6 1.4 0 2.2-1.2 3-3" />
    <circle cx="19.3" cy="10.6" r="1.6" fill="currentColor" stroke="none" />
    <path d="M7 20.5v-1M12 20.5v-1M17 20.5v-1" opacity=".45" />
  </svg>
);

// Contorno que se dibuja una vez alrededor de lo que se elige (se mide la caja: los
// atributos de <rect> no aceptan calc() en Safari)
function Trace({ play, radius = 9, inset = -5 }) {
  const ref = useRef(null);
  const [size, setSize] = useState(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setSize({ w: e.contentRect.width, h: e.contentRect.height }));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return (
    <svg
      ref={ref}
      aria-hidden="true"
      style={{
        position: "absolute",
        left: inset,
        top: inset,
        width: `calc(100% + ${-inset * 2}px)`,
        height: `calc(100% + ${-inset * 2}px)`,
        overflow: "visible",
        pointerEvents: "none",
        filter: "drop-shadow(0 0 3px rgba(255,255,255,0.45))",
      }}
    >
      {size && (
        <motion.rect
          x="0.5"
          y="0.5"
          width={Math.max(0, size.w - 1)}
          height={Math.max(0, size.h - 1)}
          rx={radius}
          fill="none"
          stroke="rgba(255,255,255,0.6)"
          strokeWidth="1"
          initial={false}
          animate={{ pathLength: play ? 1 : 0, opacity: play ? 1 : 0 }}
          transition={{ pathLength: { duration: play ? 0.55 : 0, ease: "linear" }, opacity: { duration: play ? 0.1 : 0.2 } }}
        />
      )}
    </svg>
  );
}

/* ── 01 Confianza: reel de credenciales reales ──
   Una columna de credenciales que se pierde arriba y abajo. Cada pocos segundos el reel
   baja una; la que llega al centro se enciende (cara gris, brillo suave), su contorno se
   dibuja una vez, el sello se traza y el nombre se decodifica; la que se va vuelve a ░▒▓. */
const CREDS = [
  { title: "FILACP", sub: "Federación Ibero Latinoamericana" },
  { title: "SCPREU", sub: "Sociedad de Cirugía Plástica del Uruguay" },
  { title: "ALAM", sub: "Asociación Latinoamericana de Microcirugía" },
  { title: "Universitat de Barcelona", sub: "Maestría en Cirugía Mamaria" },
];
const ROW = 64; // alto de fila + separacion
const CARD_H = 54;

function CredentialRow({ cred, offset, lit, inView, entered }) {
  const dist = Math.abs(offset);
  return (
    <motion.div
      initial={entered ? false : { opacity: 0, scale: 0.96, filter: "blur(6px)", y: offset * ROW }}
      animate={{
        opacity: inView ? 1 : 0,
        scale: inView ? 1 : 0.96,
        filter: inView ? "blur(0px)" : "blur(6px)",
        y: offset * ROW,
      }}
      transition={{
        y: { duration: 0.48, ease: SNAP },
        default: { duration: 0.45, delay: entered ? 0 : 0.055 * dist, ease: EASE },
      }}
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        top: "50%",
        marginTop: -CARD_H / 2,
        marginInline: "auto",
        width: "min(300px, 86%)",
        height: CARD_H,
      }}
    >
      {/* brillo detras de la credencial encendida */}
      <motion.div
        initial={false}
        animate={{ opacity: lit ? 1 : 0 }}
        transition={{ duration: 0.4, ease: EASE }}
        style={{
          position: "absolute",
          inset: 0,
          borderRadius: 8,
          boxShadow: "0 2px 5px rgba(0,0,0,0.2), 0 0 68px 5px rgba(104,113,121,0.3)",
        }}
      />
      <Box
        sx={{
          position: "absolute",
          inset: 0,
          borderRadius: "8px",
          overflow: "hidden",
          border: "0.75px solid",
          borderColor: lit ? "#6C757D" : "#3A3A40",
          backgroundColor: "rgba(58,58,64,0.3)",
          transition: "border-color 400ms cubic-bezier(0.23,1,0.32,1)",
        }}
      >
        <Box
          sx={{
            position: "absolute",
            inset: 0,
            background: "radial-gradient(160% 140% at 50% 110%, #444A50 0%, #585F67 50%, #6C757D 100%)",
            boxShadow: "inset 0 1px 1px rgba(255,255,255,0.1), inset 0 -1px 0 rgba(255,255,255,0.1)",
            opacity: lit ? 1 : 0,
            transition: "opacity 400ms cubic-bezier(0.23,1,0.32,1)",
          }}
        />
        {/* sello: se traza en la credencial encendida */}
        <svg {...iconProps} width="22" height="22" style={{ position: "absolute", left: 14, top: 16, color: WHITE }}>
          {SEAL_PATHS.map((d, i) => (
            <motion.path
              key={`${i}-${lit}`}
              d={d}
              initial={lit ? { pathLength: 0 } : false}
              animate={{ pathLength: 1, opacity: lit ? 1 : 0.22 }}
              transition={{ duration: 0.38, delay: lit ? 0.12 * (SEAL_PATHS.length - i) : 0, ease: EASE }}
            />
          ))}
        </svg>
        <Box
          sx={{
            position: "absolute",
            left: 48,
            right: 12,
            top: lit ? 9 : 17,
            fontSize: "13px",
            fontWeight: 500,
            lineHeight: "20px",
            color: lit ? WHITE : G400,
            transition: "top 450ms cubic-bezier(0.23,1,0.32,1), color 400ms ease",
          }}
        >
          <DecodeText text={cred.title} mode={lit ? "sweep" : "jumble"} paused={!inView || dist > 2} delay={120} />
        </Box>
        <Box
          sx={{
            position: "absolute",
            left: 48,
            right: 12,
            top: 28,
            fontSize: "11px",
            lineHeight: "16px",
            color: G300,
            whiteSpace: "nowrap",
            overflow: "hidden",
            textOverflow: "ellipsis",
            opacity: lit ? 1 : 0,
            transform: lit ? "none" : "translateY(10px)",
            filter: lit ? "none" : "blur(4px)",
            transition: lit
              ? "opacity 450ms cubic-bezier(0.23,1,0.32,1) 350ms, transform 450ms cubic-bezier(0.23,1,0.32,1) 350ms, filter 450ms cubic-bezier(0.23,1,0.32,1) 350ms"
              : "opacity 250ms cubic-bezier(0.23,1,0.32,1), transform 250ms cubic-bezier(0.23,1,0.32,1), filter 250ms cubic-bezier(0.23,1,0.32,1)",
          }}
        >
          {cred.sub}
        </Box>
      </Box>
      <Trace play={lit} radius={11} />
    </motion.div>
  );
}

export function TrustIllustration() {
  const ref = useRef(null);
  const inView = useInView(ref, { margin: "-15% 0px" });
  const reduce = useReducedMotion();
  const [k, setK] = useState(0);
  const [entered, setEntered] = useState(false);

  useEffect(() => {
    if (!inView) return;
    const done = setTimeout(() => setEntered(true), 700);
    if (reduce) return () => clearTimeout(done);
    const id = setInterval(() => setK((n) => n + 1), 2900);
    return () => {
      clearTimeout(done);
      clearInterval(id);
    };
  }, [inView, reduce]);

  const rows = [];
  for (let n = k - 3; n <= k + 3; n++) rows.push(n);

  return (
    <IllustrationPanel>
      <Box
        ref={ref}
        sx={{
          position: "absolute",
          inset: 0,
          maskImage: "linear-gradient(to bottom, transparent 0%, #000 34%, #000 66%, transparent 100%)",
          WebkitMaskImage: "linear-gradient(to bottom, transparent 0%, #000 34%, #000 66%, transparent 100%)",
        }}
      >
        {rows.map((n) => (
          <CredentialRow
            key={n}
            cred={CREDS[((n % CREDS.length) + CREDS.length) % CREDS.length]}
            offset={n - k}
            lit={inView && n === k}
            inView={inView}
            entered={entered}
          />
        ))}
      </Box>
    </IllustrationPanel>
  );
}

/* ── 02 Simulación: el modelo Crisalix pasa de antes a después ──
   Una sola tarjeta (un filete de 1px parejo, sin marco de vidrio ni contorno extra) con los
   videos 3D de Crisalix girando. Cada pocos segundos una línea barre la tarjeta y deja el otro
   estado; la etiqueta rota sobre su eje (cae una palabra, sube la otra) y un pulso de cuadrados
   punteados sale del centro. Se dibuja a tamaño real: nada se escala con transform. */
const SQUARES = [];
for (let r = -3; r <= 2; r++) for (let c = -4; c <= 3; c++) SQUARES.push({ r, c, d: Math.hypot(r + 0.5, c + 0.5) });
const WIPE = [0.65, 0, 0.35, 1];

function SimVideo({ src, poster, playing, alt }) {
  const ref = useRef(null);
  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    if (playing) v.play().catch(() => {});
    else v.pause();
  }, [playing]);
  return (
    <video
      ref={ref}
      src={src}
      poster={poster}
      aria-label={alt}
      muted
      loop
      playsInline
      preload="metadata"
      style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", objectPosition: "50% 40%", transform: "scale(1.06)" }}
    />
  );
}

export function SimulationIllustration() {
  const ref = useRef(null);
  const { step, inView, reduce } = useCycle(ref, 2, 3200);
  const after = step === 1;
  const wide = useMediaQuery("(min-width:900px)", { noSsr: true });
  const SQ = wide ? 84 : 52;
  const W = SQ * 4 - 12;

  return (
    <IllustrationPanel>
      {/* Pulso de cuadrados punteados (la tarjeta tapa los 4×4 del centro) */}
      <Box
        aria-hidden="true"
        sx={{
          position: "absolute",
          inset: 0,
          maskImage: "radial-gradient(closest-side, #000 25%, rgba(0,0,0,0.35) 60%, transparent 92%)",
          WebkitMaskImage: "radial-gradient(closest-side, #000 25%, rgba(0,0,0,0.35) 60%, transparent 92%)",
        }}
      >
        {SQUARES.map(({ r, c, d }) => (
          <motion.div
            key={`${r}${c}-${step}`}
            initial={{ borderColor: "rgba(255,255,255,0.07)" }}
            animate={
              inView && !reduce && d > 1.5
                ? { borderColor: ["rgba(255,255,255,0.07)", `rgba(255,255,255,${Math.max(0.12, 0.6 - d * 0.1)})`, "rgba(255,255,255,0.07)"] }
                : {}
            }
            transition={{ duration: 1, delay: 0.15 + d * 0.1, ease: "easeOut", times: [0, 0.22, 1] }}
            style={{ position: "absolute", left: "50%", top: "50%", width: SQ, height: SQ, marginLeft: c * SQ, marginTop: r * SQ, border: "0.75px dashed" }}
          />
        ))}
      </Box>

      <motion.div
        ref={ref}
        initial={reduce ? false : { opacity: 0, y: 10, filter: "blur(6px)" }}
        animate={inView ? { opacity: 1, y: 0, filter: "blur(0px)" } : {}}
        transition={{ duration: 0.5, ease: EASE }}
        style={{
          position: "absolute",
          left: "50%",
          top: "50%",
          width: W,
          height: W,
          marginLeft: -W / 2,
          marginTop: -W / 2,
          borderRadius: wide ? 14 : 10,
          overflow: "hidden",
          background: "#fff",
          // un solo filete parejo en todo el contorno + sombra de apoyo
          boxShadow: "0 0 0 1px rgba(255,255,255,0.18), 0 28px 56px -24px rgba(0,0,0,0.7)",
        }}
      >
        <SimVideo src="/videos/antes.mp4" poster="/videos/antes-poster.webp" playing={inView && !reduce} alt="Simulación Crisalix: antes" />
        <motion.div
          initial={false}
          animate={{ clipPath: after ? "inset(0% 0 0 0)" : "inset(0 0 100% 0)" }}
          transition={{ duration: reduce ? 0 : 0.6, ease: WIPE }}
          style={{ position: "absolute", inset: 0 }}
        >
          <SimVideo src="/videos/despues.mp4" poster="/videos/despues-poster.webp" playing={inView && !reduce} alt="Simulación Crisalix: después" />
        </motion.div>
        {/* línea de barrido: acompaña el borde del corte */}
        {!reduce && (
          <motion.div
            key={step}
            initial={{ top: "0%", opacity: 0 }}
            animate={{ top: "100%", opacity: [0, 1, 1, 0] }}
            transition={{ top: { duration: 0.6, ease: WIPE }, opacity: { duration: 0.6, times: [0, 0.12, 0.8, 1] } }}
            style={{ position: "absolute", left: 0, right: 0, height: 1, marginTop: -0.5, background: "#2F62EC", boxShadow: "0 0 10px rgba(47,98,236,0.6)" }}
          />
        )}
        {/* etiqueta: la palabra rota sobre el eje X (cae "Antes", sube "Después") y la píldora acompaña el ancho */}
        <motion.div
          layout
          transition={{ layout: { duration: 0.35, ease: EASE } }}
          style={{
            position: "absolute",
            left: 10,
            bottom: 10,
            height: 24,
            padding: "0 10px",
            borderRadius: 6,
            background: "rgba(16,18,24,0.78)",
            backdropFilter: "blur(10px)",
            WebkitBackdropFilter: "blur(10px)",
            color: WHITE,
            fontSize: 11.5,
            fontWeight: 500,
            letterSpacing: "0.01em",
            display: "flex",
            alignItems: "center",
            overflow: "hidden",
            perspective: 240,
          }}
        >
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.span
              key={after ? "d" : "a"}
              layout="position"
              initial={reduce ? { opacity: 0 } : { rotateX: -90, y: 9, opacity: 0 }}
              animate={{ rotateX: 0, y: 0, opacity: 1 }}
              exit={reduce ? { opacity: 0 } : { rotateX: 90, y: -9, opacity: 0 }}
              transition={{ duration: 0.38, ease: EASE, delay: after ? 0.18 : 0 }}
              style={{ display: "block", transformOrigin: "50% 50% -6px", backfaceVisibility: "hidden", whiteSpace: "nowrap" }}
            >
              {after ? "Después" : "Antes"}
            </motion.span>
          </AnimatePresence>
        </motion.div>
      </motion.div>

      <Box sx={{ position: "absolute", left: 14, top: 12, display: "flex", alignItems: "center", gap: "7px", fontSize: "10.5px", color: G300 }}>
        <Box component="span" sx={{ width: 5, height: 5, borderRadius: "50%", background: WHITE, display: "block" }} />
        Crisalix 3D
      </Box>

      {/* Conversion: la simulacion es el mejor gancho para pedir la consulta */}
      <Box
        component={Link}
        to="/contacto"
        sx={{
          position: "absolute",
          right: 14,
          bottom: 12,
          display: "inline-flex",
          alignItems: "center",
          gap: "4px",
          whiteSpace: "nowrap",
          fontSize: "11px",
          fontWeight: 500,
          color: G300,
          textDecoration: "none",
          transition: "color 300ms ease",
          "& .arr": { transition: "transform 250ms cubic-bezier(0.23,1,0.32,1)" },
          "&:hover": { color: WHITE },
          "&:hover .arr": { transform: "translateX(2px)" },
        }}
      >
        Pedí tu simulación <span className="arr">›</span>
      </Box>
    </IllustrationPanel>
  );
}

/* ── 03 Tecnología: corte de piel, cada equipo actua a su profundidad ──
   Las capas se dibujan de abajo hacia arriba al entrar. Cada pocos segundos la marca de
   las pestañas se desliza al siguiente equipo, los haces bajan (snap) hasta su capa, la
   capa se aclara y un anillo punteado sale una vez desde el punto de accion. */
// Profundidades segun src/data/procedimientos.js (superficie → grasa).
const TECH = [
  { name: "DuoGlide", depth: 22, layer: 0, note: "Superficie de la piel" },
  { name: "Morpheus8", depth: 62, layer: 1, note: "Colágeno en profundidad" },
  { name: "INDIBA", depth: 92, layer: 1, note: "Regeneración desde adentro" },
  { name: "BodyTite", depth: 140, layer: 2, note: "Grasa y tensado de piel" },
];
const LAYERS = [
  { label: "Epidermis", y: 8 },
  { label: "Dermis", y: 34 },
  { label: "Hipodermis", y: 104 },
];
const wave = (y, amp = 2.2) =>
  `M0 ${y} C 40 ${y - amp}, 80 ${y + amp}, 120 ${y} S 200 ${y - amp}, 240 ${y} S 300 ${y + amp}, 320 ${y}`;
const BEAMS = [140, 160, 180];
const LOBES = [[214, 128, 9], [236, 146, 11], [262, 126, 8], [286, 148, 10], [62, 140, 10], [90, 124, 7]];

export function TechIllustration() {
  const ref = useRef(null);
  const { step, inView } = useCycle(ref, TECH.length, 3000); // 4 × 3 s = 12 s, la duración de la pestaña
  const t = TECH[step];
  const draw = (i) => ({
    initial: { pathLength: 0, opacity: 0 },
    animate: inView ? { pathLength: 1, opacity: 1 } : {},
    transition: { duration: 0.38, delay: 0.1 + i * 0.07, ease: EASE },
  });

  return (
    <IllustrationPanel>
      {/* Pestañas sobre una linea punteada; la marca se desliza */}
      <Box ref={ref} sx={{ position: "absolute", top: 6, left: 14, right: 14, height: 32, display: "flex", gap: { xs: "14px", md: "18px" }, alignItems: "center" }}>
        <Box sx={{ position: "absolute", left: 0, right: 0, bottom: 0, height: "1px", backgroundImage: "linear-gradient(90deg, rgba(255,255,255,0.18) 50%, transparent 0)", backgroundSize: "4px 1px" }} />
        {TECH.map((x, i) => (
          <Box key={x.name} sx={{ position: "relative", height: "100%", display: "flex", alignItems: "center", fontSize: "11px", fontWeight: 500, color: i === step ? WHITE : G400, transition: "color 300ms ease" }}>
            {x.name}
            {i === step && (
              <motion.i
                layoutId="tech-mark"
                transition={{ duration: 0.25, ease: [0.77, 0, 0.175, 1] }}
                style={{ position: "absolute", left: -1, right: -1, bottom: -0.5, height: 2, borderRadius: 1, background: WHITE }}
              />
            )}
          </Box>
        ))}
      </Box>

      <Box
        component="svg"
        viewBox="0 0 320 170"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
        sx={{ position: "absolute", left: 0, top: 44, width: "100%", height: "calc(100% - 80px)" }}
      >
        <defs>
          <linearGradient id="ag-beam" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={WHITE} stopOpacity="0" />
            <stop offset="1" stopColor={WHITE} stopOpacity="0.9" />
          </linearGradient>
        </defs>

        {LAYERS.map((l, i) => {
          const next = LAYERS[i + 1]?.y ?? 170;
          const on = t.layer === i;
          return (
            <g key={l.label}>
              <rect x="0" y={l.y} width="320" height={next - l.y} fill={WHITE} style={{ opacity: on ? 0.04 : 0, transition: "opacity 400ms cubic-bezier(0.23,1,0.32,1)" }} />
              <motion.path d={wave(l.y)} stroke="rgba(255,255,255,0.28)" strokeWidth="0.75" fill="none" {...draw(LAYERS.length - i)} />
              <text x="10" y={l.y + 14} fontSize="7.5" letterSpacing=".08em" fill={on ? WHITE : G400} style={{ transition: "fill 300ms ease" }}>
                {l.label.toUpperCase()}
              </text>
            </g>
          );
        })}
        {[48, 62, 76, 90].map((y, i) => (
          <motion.path key={y} d={wave(y, 3)} stroke="rgba(255,255,255,0.07)" strokeWidth="0.75" fill="none" strokeDasharray="3 4" {...draw(3 + i * 0.5)} />
        ))}
        {LOBES.map(([cx, cy, r], i) => (
          <motion.ellipse key={i} cx={cx} cy={cy} rx={r * 1.3} ry={r} stroke="rgba(255,255,255,0.12)" strokeWidth="0.75" fill="none" {...draw(i * 0.5)} />
        ))}

        {BEAMS.map((x, i) => (
          <g key={x}>
            <motion.line
              x1={x}
              x2={x}
              y1="-12"
              initial={{ y2: -12 }}
              animate={{ y2: inView ? t.depth : -12 }}
              transition={{ duration: 0.48, delay: 0.04 * i, ease: SNAP }}
              stroke="url(#ag-beam)"
              strokeWidth="1"
            />
            <motion.circle
              cx={x}
              r="1.8"
              fill={WHITE}
              initial={{ cy: -12 }}
              animate={{ cy: inView ? t.depth : -12 }}
              transition={{ duration: 0.48, delay: 0.04 * i, ease: SNAP }}
              style={{ filter: "drop-shadow(0 0 3px rgba(255,255,255,0.8))" }}
            />
          </g>
        ))}
        {inView && (
          <motion.ellipse
            key={step}
            cx="160"
            cy={t.depth}
            fill="none"
            stroke="rgba(255,255,255,0.5)"
            strokeWidth="0.75"
            strokeDasharray="2 3"
            initial={{ rx: 22, ry: 5, opacity: 0.9 }}
            animate={{ rx: 90, ry: 16, opacity: 0 }}
            transition={{ duration: 1.1, delay: 0.45, ease: EASE }}
          />
        )}
      </Box>

      <Box sx={{ position: "absolute", left: 14, right: 14, bottom: 12, display: "flex", justifyContent: "space-between", fontSize: "11px" }}>
        <Box sx={{ color: WHITE }}>
          <DecodeText key={t.name} text={t.note} mode={inView ? "sweep" : "still"} delay={300} sweep={600} />
        </Box>
        <Box sx={{ color: G400 }}>{LAYERS[t.layer].label}</Box>
      </Box>
    </IllustrationPanel>
  );
}

/* ── 04 Recuperación: el video en un teléfono + avisos de seguimiento ── */
const NOTES = [
  { title: "Control post-op", meta: "Día 7 · Confirmado" },
  { title: "Mensaje de tu equipo", meta: "¿Cómo te sentís hoy?" },
  { title: "Recuperación", meta: "Evolución favorable" },
];

export function RecoveryIllustration({ poster, onOpen }) {
  const ref = useRef(null);
  const { step, inView } = useCycle(ref, NOTES.length, 3780); // 2 vueltas de avisos = 22,7 s, lo que dura el video
  const videoRef = (el) => {
    if (el) {
      // React no setea el atributo muted de forma confiable; sin el, iOS/Android bloquean el autoplay.
      el.muted = true;
      el.defaultMuted = true;
      el.setAttribute("muted", "");
    }
  };

  return (
    <IllustrationPanel onClick={onOpen} sx={{ cursor: "pointer" }}>
      <motion.div
        ref={ref}
        initial={{ opacity: 0, scale: 0.96, y: 14, filter: "blur(6px)" }}
        animate={inView ? { opacity: 1, scale: 1, y: 0, filter: "blur(0px)" } : {}}
        transition={{ duration: 0.45, ease: EASE }}
        style={{
          position: "absolute",
          left: "50%",
          top: 26,
          width: 164,
          height: 326,
          marginLeft: -82,
          filter: "drop-shadow(0 0 34px rgba(104,113,121,0.25))",
        }}
      >
        {/* Pantalla: el hueco del mockup (113,77)-(1401,2871) sobre 1513x3005, radio 199 */}
        <Box sx={{ position: "absolute", left: "7.47%", top: "2.56%", width: "85.15%", height: "92.98%", borderRadius: "22px", overflow: "hidden", background: "#000" }}>
          <Box
            component="video"
            ref={videoRef}
            autoPlay
            muted
            loop
            playsInline
            preload="metadata"
            poster={poster}
            disablePictureInPicture
            disableRemotePlayback
            aria-hidden="true"
            sx={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "center 40%", pointerEvents: "none" }}
          >
            <source src="/videos/recupera.webm" type="video/webm" />
            <source src="/videos/recupera.mp4" type="video/mp4" />
          </Box>
        </Box>
        <Box component="img" src="/images/iphone-negro-frontal.webp" alt="" aria-hidden="true" sx={{ position: "absolute", inset: 0, width: "100%", height: "100%", pointerEvents: "none", userSelect: "none" }} />
      </motion.div>

      {/* Aviso de seguimiento */}
      <Box sx={{ position: "absolute", left: "50%", top: { xs: 74, md: 84 }, width: 212, ml: "-106px", zIndex: 2 }}>
        <AnimatePresence mode="wait">
          {inView && (
            <motion.div
              key={step}
              initial={{ opacity: 0, y: 6, filter: "blur(4px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)", transition: { duration: 0.5, delay: 0.18, ease: EASE } }}
              exit={{ opacity: 0, y: -4, filter: "blur(4px)", transition: { duration: 0.2, ease: EASE } }}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 9,
                padding: "8px 10px",
                borderRadius: 8,
                background: "rgba(40,41,47,0.72)",
                backdropFilter: "blur(14px)",
                WebkitBackdropFilter: "blur(14px)",
                border: "0.75px solid rgba(255,255,255,0.14)",
                boxShadow: "0 8px 24px rgba(0,0,0,0.35)",
              }}
            >
              <Box
                component="img"
                src="/images/GR_9_Isologo_Blanco.png"
                alt=""
                aria-hidden="true"
                sx={{ width: 26, height: 26, borderRadius: "5px", background: "#16171C", p: "4px", flexShrink: 0 }}
              />
              <Box sx={{ lineHeight: 1.25, minWidth: 0 }}>
                <Box sx={{ fontSize: "11px", fontWeight: 500, color: WHITE }}>{NOTES[step].title}</Box>
                <Box sx={{ fontSize: "10px", color: G300 }}>{NOTES[step].meta}</Box>
              </Box>
            </motion.div>
          )}
        </AnimatePresence>
      </Box>

      {/* Cue: tocar para ver con audio */}
      <Box
        sx={{
          position: "absolute",
          bottom: 12,
          right: 12,
          width: 36,
          height: 36,
          borderRadius: "50%",
          backgroundColor: "rgba(255,255,255,0.12)",
          backdropFilter: "blur(8px)",
          WebkitBackdropFilter: "blur(8px)",
          border: "0.75px solid rgba(255,255,255,0.45)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          zIndex: 3,
          pointerEvents: "none",
        }}
      >
        <Play size={14} color="#fff" fill="#fff" style={{ marginLeft: "2px" }} />
      </Box>

      <Box
        sx={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 0,
          height: 70,
          zIndex: 1,
          pointerEvents: "none",
          background: "linear-gradient(180deg, rgba(8,10,18,0) 0%, rgba(8,10,18,0.85) 100%)",
        }}
      />
    </IllustrationPanel>
  );
}
