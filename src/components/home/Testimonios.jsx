import React, { useState, useRef, useEffect, useCallback } from 'react';
import { gsap } from 'gsap';
import ReviewSummary from "./ReviewSummary";
import { Box, Typography } from '@mui/material';
import { Star } from 'lucide-react';
import { TESTIMONIOS } from '../../data/reviews';

// "G" de Google en sus cuatro colores, para marcar las reseñas que vienen de Google.
function GoogleMark({ size = 16 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true">
      <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
      <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
      <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
      <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
    </svg>
  );
}

// Card de testimonio: la cita y el autor dentro de la card, radio corto y borde fino.
// Las reseñas de Google suman fecha y la marca de Google: más verificables.
function TestimonioCard({ testimonio }) {
  const isGoogle = testimonio.source === 'google';
  const initial = testimonio.author.trim().charAt(0).toUpperCase();
  return (
    <Box
      sx={{
        height: '100%',
        boxSizing: 'border-box',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        textAlign: 'left',
        /* alto mínimo para que la fila respire aunque las citas sean cortas (las del carrusel
           igualan al más alto); un poco más de aire arriba que abajo */
        minHeight: { xs: '280px', md: '320px' },
        p: { xs: '32px 24px 24px', md: '32px 32px 24px' },
        borderRadius: '8px',
        /* gris frío (no crema): degradé suave de arriba a abajo, sin borde dibujado */
        background: 'linear-gradient(180deg, #F2F3F6 0%, #E9EBEF 100%)',
        boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.7), 0 0 0 1px rgba(15,23,42,0.03)',
        transition: 'box-shadow 200ms ease-out',
        '@media (hover: hover) and (pointer: fine)': {
          '&:hover': { boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.7), 0 0 0 1px rgba(15,23,42,0.06), 0 8px 24px -16px rgba(15,23,42,0.25)' },
        },
      }}
    >
      <Box>
        {/* estrellas solo si la reseña trae su puntaje (`rating`); el promedio va en ReviewSummary */}
        {typeof testimonio.rating === 'number' && (
          <Box
            role="img"
            sx={{ display: 'inline-flex', gap: '2px', mb: '16px' }}
            aria-label={`${testimonio.rating} de 5 estrellas`}
          >
            {[0, 1, 2, 3, 4].map((i) => (
              <Star key={i} size={15} strokeWidth={0} fill={i < testimonio.rating ? '#F5B400' : '#DADCE2'} aria-hidden="true" />
            ))}
          </Box>
        )}
        <Box
          component="p"
          sx={{
            m: 0,
            fontFamily: 'Poppins',
            fontSize: { xs: '17px', md: '17.5px' },
            fontWeight: 500,
            lineHeight: 1.5,
            letterSpacing: '-0.012em',
            color: '#1C1C21',
          }}
        >
          “{testimonio.text}”
        </Box>
      </Box>

      <Box sx={{ mt: '24px', pt: '14px', borderTop: '1px solid rgba(15,23,42,0.06)', display: 'flex', alignItems: 'center', gap: '12px' }}>
        <Box
          aria-hidden="true"
          sx={{
            width: 34, height: 34, flex: 'none', borderRadius: '50%',
            display: 'grid', placeItems: 'center',
            background: '#DDE0E6', color: '#3A3B44',
            fontFamily: 'Poppins', fontSize: '14px', fontWeight: 500,
          }}
        >
          {initial}
        </Box>
        <Box sx={{ minWidth: 0 }}>
          <Box sx={{ fontFamily: 'Poppins', fontSize: '15px', fontWeight: 500, color: '#111827', lineHeight: 1.3 }}>
            {testimonio.author}
          </Box>
          <Box sx={{ fontFamily: 'Poppins', fontSize: '13px', color: '#6B7280', mt: '2px' }}>
            {isGoogle ? `Reseña en Google${testimonio.date ? ` · ${testimonio.date}` : ''}` : 'Paciente'}
          </Box>
        </Box>
        {isGoogle && (
          <Box sx={{ ml: 'auto', flex: 'none', display: 'flex' }}>
            <GoogleMark size={18} />
          </Box>
        )}
      </Box>
    </Box>
  );
}

const TestimoniosCarousel = () => {
  const sectionRef = useRef(null);
  const trackRef = useRef(null); // contenedor con scroll horizontal nativo
  const [progress, setProgress] = useState(0);
  const testimonios = TESTIMONIOS;

  /* Movimiento: scroll horizontal NATIVO (trackpad y touch con su inercia de sistema; Lenis solo
     toma el scroll vertical, así que no lo bloquea). Con mouse: arrastre 1:1 y, al soltar, sigue
     con inercia y se acomoda en la card más cercana con un tween de GSAP (ease-out largo). */
  const updateProgress = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    setProgress(max > 0 ? (el.scrollLeft / max) * 100 : 0);
  }, []);

  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;
    let raf = 0;
    const onScroll = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(updateProgress); };
    el.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    updateProgress();

    // arrastre con mouse (en touch manda el scroll nativo)
    let down = false, startX = 0, startLeft = 0, lastX = 0, lastT = 0, vel = 0, moved = false, tween = null;
    const cardStep = () => {
      const card = el.querySelector('[data-tcard]');
      if (!card) return el.clientWidth;
      return card.getBoundingClientRect().width + parseFloat(getComputedStyle(el.firstElementChild).columnGap || '0');
    };
    const onDown = (e) => {
      if (e.pointerType !== 'mouse' || e.button !== 0) return;
      down = true; moved = false;
      tween?.kill();
      startX = lastX = e.clientX; startLeft = el.scrollLeft; lastT = performance.now(); vel = 0;
      el.style.scrollSnapType = 'none';
    };
    const onMove = (e) => {
      if (!down) return;
      const dx = e.clientX - startX;
      if (Math.abs(dx) > 3) { moved = true; el.classList.add('is-dragging'); }
      el.scrollLeft = startLeft - dx;
      const now = performance.now();
      const dt = Math.max(1, now - lastT);
      vel = 0.8 * ((e.clientX - lastX) / dt) + 0.2 * vel; // px/ms, suavizada
      lastX = e.clientX; lastT = now;
    };
    const onUp = () => {
      if (!down) return;
      down = false;
      el.classList.remove('is-dragging');
      const max = el.scrollWidth - el.clientWidth;
      const step = cardStep();
      const projected = el.scrollLeft - vel * 320; // dónde llegaría por inercia
      const target = Math.max(0, Math.min(max, Math.round(projected / step) * step));
      const dist = Math.abs(target - el.scrollLeft);
      tween = gsap.to(el, {
        scrollLeft: target,
        duration: Math.min(1.1, 0.45 + dist / 1800),
        ease: 'power3.out',
        onComplete: () => { el.style.scrollSnapType = ''; },
      });
    };
    // un arrastre no debe disparar clicks (links dentro de las cards)
    const onClick = (e) => { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } };
    el.addEventListener('pointerdown', onDown);
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    el.addEventListener('click', onClick, true);
    return () => {
      cancelAnimationFrame(raf);
      tween?.kill();
      el.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      el.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      el.removeEventListener('click', onClick, true);
    };
  }, [updateProgress]);

  return (
    <Box
      ref={sectionRef}
      id="testimonios-home"
      sx={{
        padding: { xs: '80px 0 40px 0', md: '80px 0' },
        width: '100%',
        backgroundColor: '#FAFFFF'
      }}
    >
      <Box sx={{ maxWidth: '1920px', mx: 'auto', px: { xs: '20px', md: '70px' } }}>
        {/* Header */}
        <Box
          className="testimonios-header"
          sx={{
            display: 'flex',
            width: { xs: '100%', md: '50%' },
            textAlign: 'start',
            flexDirection: 'column',
            alignItems: 'flex-start',
            marginBottom: { xs: '60px', md: '64px' }
          }}
        >
          {/* Eyebrow numerado — consistente con el resto de la home */}
          <Box sx={{ display: 'flex', alignItems: 'baseline', gap: '10px', mb: { xs: '20px', md: '24px' } }}>
            <Typography component="span" sx={{
              fontFamily: "Poppins, sans-serif", fontSize: { xs: "16px", md: "18px" },
              fontWeight: 600, color: "rgba(0,0,0,0.42)", lineHeight: 1,
            }}>
              03
            </Typography>
            <Typography component="span" sx={{
              fontFamily: "Poppins, sans-serif", fontSize: { xs: "16px", md: "18px" }, fontWeight: 500,
              textTransform: "uppercase", color: "#000000", letterSpacing: "0.03em", lineHeight: 1,
            }}>
              Testimonios
            </Typography>
          </Box>
          <Typography
            component="h2"
            sx={{
              fontFamily: 'Poppins',
              fontSize: { xs: 'clamp(30px, 8.4vw, 36px)', md: '44px', xl: '58px' },
              lineHeight: 1.08,
              letterSpacing: { xs: '-1px', md: '-2px' },
              fontWeight: 400,
              color: '#1F2937',
              marginBottom: '16px',
            }}
          >
            Confianza en
            {/* gris como la 2da línea de los demás títulos (FAQ, Procedimientos); el celeste queda para detalles chicos */}
            <Box component="span" sx={{ display: 'block', color: '#808080' }}>
              cada proceso
            </Box>
          </Typography>

          <Typography sx={{
            width: '100%',
            fontFamily: 'Poppins, sans-serif',
            fontSize: { xs: '16px', md: '18px' },
            lineHeight: '1.6',
            color: '#6B7280',
            fontWeight: 500,
            maxWidth: '400px'
          }}>
            Cercanía y profesionalismo en cada etapa.
          </Typography>

          <ReviewSummary />
        </Box>

        {/* Carrusel: scroll horizontal nativo a sangre (llega al borde de la pantalla) */}
        <Box
          ref={trackRef}
          className="testimonios-track"
          role="region"
          aria-label="Testimonios de pacientes"
          tabIndex={0}
          sx={{
            mx: { xs: '-20px', md: '-70px' },
            px: { xs: '20px', md: '70px' },
            scrollPaddingInline: { xs: '20px', md: '70px' },
            mb: '48px',
            overflowX: 'auto',
            overflowY: 'hidden',
            overscrollBehaviorX: 'contain',
            scrollSnapType: 'x mandatory',
            scrollbarWidth: 'none',
            '&::-webkit-scrollbar': { display: 'none' },
            cursor: { md: 'grab' },
            userSelect: 'none',
            '&.is-dragging': { cursor: 'grabbing', scrollSnapType: 'none' },
            '&:focus-visible': { outline: '2px solid #0081C7', outlineOffset: '4px' },
          }}
        >
          <Box
            sx={{
              display: 'grid',
              gridAutoFlow: 'column',
              // 1 card en teléfono (con la siguiente asomando), 2 en tablet, 4 en escritorio
              gridAutoColumns: {
                xs: 'calc(100% - 40px)',
                sm: 'calc((100% - 24px) / 2)',
                lg: 'calc((100% - 3 * 24px) / 4)',
              },
              columnGap: { xs: '16px', sm: '24px' },
            }}
          >
            {testimonios.map((t, i) => (
              <Box key={i} data-tcard sx={{ scrollSnapAlign: 'start' }}>
                <TestimonioCard testimonio={t} />
              </Box>
            ))}
          </Box>
        </Box>
      </Box>

      {/* Barra de progreso: sigue el scroll real del carrusel */}
      <Box
        className="testimonios-progress"
        sx={{ maxWidth: '1920px', mx: 'auto', px: { xs: '20px', md: '70px' }, display: 'flex', alignItems: 'center', gap: '20px' }}
      >
        <span style={{
          color: '#000000',
          fontWeight: '500',
          whiteSpace: 'nowrap',
          fontFamily: 'Poppins',
          fontSize: '14px'
        }}>
          {testimonios.length} Testimonios
        </span>
        <div style={{ 
          flex: 1,
          height: '3px',
          backgroundColor: '#E5E7EB',
          borderRadius: '2px',
          overflow: 'hidden'
        }}>
          <div 
            style={{ 
              height: '100%',
              background: '#000000',
              borderRadius: '2px',
              width: `${progress}%`,
              transition: 'width 120ms linear'
            }}
          />
        </div>
      </Box>
    </Box>
  );
};

export default TestimoniosCarousel;
