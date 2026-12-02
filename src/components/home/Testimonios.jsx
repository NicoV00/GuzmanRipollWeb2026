import React, { useState, useRef, useEffect } from 'react';
import ReviewSummary from "./ReviewSummary";
import { Box, Typography } from '@mui/material';


// Card de testimonio: la cita y el autor dentro de la card, radio corto y borde fino.
function TestimonioCard({ testimonio }) {
  return (
    <Box
      sx={{
        height: '100%',
        boxSizing: 'border-box',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        textAlign: 'left',
        /* sin altura mínima: la card mide lo que su texto (las del carrusel igualan
           al más alto); un poco más de aire arriba que abajo */
        p: { xs: '30px 24px 22px', md: '32px 28px 24px' },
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
        “{testimonio.testimonio}”
      </Box>

      <Box sx={{ mt: '24px', pt: '14px', borderTop: '1px solid rgba(15,23,42,0.06)' }}>
        <Box sx={{ fontFamily: 'Poppins', fontSize: '15px', fontWeight: 500, color: '#111827', lineHeight: 1.3 }}>
          {testimonio.author}
        </Box>
        <Box sx={{ fontFamily: 'Poppins', fontSize: '13px', color: '#6B7280', mt: '2px' }}>
          Paciente
        </Box>
      </Box>
    </Box>
  );
}

const TestimoniosCarousel = () => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [startX, setStartX] = useState(0);
  const [dragOffset, setDragOffset] = useState(0);
  const carouselRef = useRef(null);
  const containerRef = useRef(null);
  const [cardsToShow, setCardsToShow] = useState(3);
  const sectionRef = useRef(null);
  const isMobile = window.innerWidth < 768;
  const sidePad = isMobile ? 20 : 70;

  /* La entrada la hace <ScrollReveal> en Home: el GSAP con ScrollTrigger calculaba posiciones
     antes de que cargara el contenido de arriba y en teléfono dejaba el carrusel invisible. */

  const testimonios = [
    {
      author: "Ignacio Espeche",
      testimonio: "Excelente el Dr. Ripoll, en todo momento me hizo sentir seguro, explicándome paso a paso. El equipo del Dr. dando apoyo en el pre y postoperatorio, muy atentos y cuidadosos."
    },
    {
      author: "María González",
      testimonio: "La atención del Dr. Ripoll fue excepcional. Me explicó cada detalle del procedimiento y el resultado superó todas mis expectativas. Su equipo es muy profesional."
    },
    {
      author: "Carlos Mendoza",
      testimonio: "Increíble experiencia con el Dr. Ripoll. Su técnica y dedicación son incomparables. Me sentí en las mejores manos desde el primer día hasta la recuperación completa."
    },
    {
      author: "Ana Patricia Silva",
      testimonio: "Recomiendo al Dr. Ripoll sin dudarlo. Su profesionalismo y calidez humana hacen que te sientas cómodo y confiado durante todo el proceso quirúrgico."
    },
    {
      author: "Roberto Fernández",
      testimonio: "El Dr. Ripoll cambió mi vida. Su expertise y el cuidado de todo su equipo médico fueron fundamentales para obtener los resultados que siempre había soñado."
    },
    {
      author: "Laura Martínez",
      testimonio: "Estoy muy agradecida con el Dr. Ripoll. Su atención personalizada y seguimiento post-operatorio demuestran su verdadero compromiso con cada paciente."
    },
    {
      author: "Diego Herrera",
      testimonio: "La precisión y el arte del Dr. Ripoll son extraordinarios. Cada consulta fue educativa y el resultado final superó todas mis expectativas por completo."
    },
    {
      author: "Valentina Ramos",
      testimonio: "El Dr. Ripoll es un cirujano excepcional. Su dedicación, experiencia y el trato humano que recibí durante todo el proceso fueron realmente únicos."
    },
    {
      author: "Sebastián Torres",
      testimonio: "Elegir al Dr. Ripoll fue la mejor decisión. Su profesionalismo, técnica avanzada y el cuidado integral que ofrece son verdaderamente incomparables."
    }
  ];

  // Responsive cards to show
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 640) {
        setCardsToShow(1);
      } else if (window.innerWidth < 1024) {
        setCardsToShow(2);
      } else {
        setCardsToShow(4);
      }
    };

    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Ensure currentIndex stays within bounds when cardsToShow or testimonios change
  useEffect(() => {
    const newMax = Math.max(0, testimonios.length - cardsToShow);
    setCurrentIndex(prev => Math.min(prev, newMax));
  }, [cardsToShow, testimonios.length]);

  const maxIndex = Math.max(0, testimonios.length - cardsToShow);

  const handlePrevious = () => {
    setCurrentIndex(prev => Math.max(0, prev - 1));
    setDragOffset(0);
  };

  const handleNext = () => {
    setCurrentIndex(prev => Math.min(maxIndex, prev + 1));
    setDragOffset(0);
  };

  // Mouse drag handlers
  const handleMouseDown = (e) => {
    setIsDragging(true);
    setStartX(e.clientX);
    e.preventDefault();
  };

  const handleMouseMove = (e) => {
    if (!isDragging) return;
    e.preventDefault();
    const currentX = e.clientX;
    const diff = currentX - startX;
    setDragOffset(diff);
  };

  const handleMouseUp = () => {
    if (!isDragging) return;
    setIsDragging(false);
    
    const threshold = 100;
    // Invertido: arrastrar a la derecha (dragOffset > 0) mueve a la tarjeta anterior
    if (dragOffset > threshold && currentIndex > 0) {
      handlePrevious();
    } else if (dragOffset < -threshold && currentIndex < maxIndex) {
      handleNext();
    }
    setDragOffset(0);
  };

  // Touch handlers for mobile
  const handleTouchStart = (e) => {
    setIsDragging(true);
    setStartX(e.touches[0].clientX);
  };

  const handleTouchMove = (e) => {
    if (!isDragging) return;
    const currentX = e.touches[0].clientX;
    const diff = currentX - startX;
    setDragOffset(diff);
  };

  const handleTouchEnd = () => {
    if (!isDragging) return;
    setIsDragging(false);
    
    const threshold = 50;
    // Invertido: arrastrar a la derecha (dragOffset > 0) mueve a la tarjeta anterior
    if (dragOffset > threshold && currentIndex > 0) {
      handlePrevious();
    } else if (dragOffset < -threshold && currentIndex < maxIndex) {
      handleNext();
    }
    setDragOffset(0);
  };

  // Calculate the transform value
  const getTransformValue = () => {
    if (!containerRef.current) return 0;
    // El contenedor sale hasta el borde de la pantalla (margen negativo + padding):
    // las cards se miden contra el ancho útil, sin ese padding.
    const containerWidth = containerRef.current.clientWidth - 2 * sidePad;
    // En móvil, el ancho de cada card incluye el margin de 16px
    const cardWidth = isMobile ? containerWidth + 16 : containerWidth / cardsToShow;
    // Calculate the desired offset based on currentIndex and drag
    const desired = (currentIndex * cardWidth) - dragOffset;

    // Calculate bounds: minDesired is 0 (start), maxDesired is the maximum scrollable offset
    const maxOffset = Math.max(0, (testimonios.length * cardWidth) - containerWidth);
    // desired corresponds to positive scroll to the right; clamp between 0 and maxOffset
    const clamped = Math.max(0, Math.min(desired, maxOffset));

    return -clamped;
  };

  // Progress bar calculation - ultra smooth and perfect loading
  const getProgressWidth = () => {
    const totalSlides = maxIndex + 1;
    const currentProgress = currentIndex / Math.max(totalSlides - 1, 1);
    return Math.min(currentProgress * 100, 100);
  };
  
  const progress = getProgressWidth();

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
      <div style={{
        maxWidth: '1920px',
        margin: '0 auto',
        paddingLeft: isMobile ? '20px' : '70px',
        paddingRight: isMobile ? '20px' : '70px'
      }}>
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
              04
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
            <Box component="span" sx={{ display: 'block', color: 'textAccent' }}>
              cada proceso
            </Box>
          </Typography>

          <Typography sx={{ 
            width: '100%', 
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

        {/* Carousel Container */}
        <div className="testimonios-carousel" style={{ position: 'relative', marginBottom: '48px' }}>
          <div 
            ref={containerRef}
            style={{
              overflow: 'hidden',
              position: 'relative',
              /* full-bleed: al deslizar, las cards llegan al borde de la pantalla en vez de cortarse en el margen */
              marginInline: -sidePad,
              paddingInline: sidePad,
              boxSizing: 'content-box',
            }}
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={handleMouseUp}
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
          >
            <div
              ref={carouselRef}
              style={{
                display: 'flex',
                transition: isDragging ? 'none' : 'transform 0.6s cubic-bezier(0.4, 0, 0.2, 1)',
                transform: `translateX(${getTransformValue()}px)`,
                cursor: isDragging ? 'grabbing' : 'grab',
                userSelect: 'none',
                paddingInline: isMobile ? '0' : '0',
                marginInline: isMobile ? '0' : '0',
              }}
            >
              {testimonios.map((testimonio, index) => (
                <div
                  key={index}
                  style={{
                    width: isMobile ? '100%' : `${100 / cardsToShow}%`,
                    flex: 'none',
                    padding: isMobile ? '0' : '0 12px',
                    boxSizing: 'border-box',
                    marginRight: isMobile && index < testimonios.length - 1 ? '16px' : '0'
                  }}
                >
                  <TestimonioCard testimonio={testimonio} />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Progress Bar */}
      <div
        className="testimonios-progress"
        style={{
          width: '100%',
          padding: isMobile ? '0 20px' : '0 70px',
          display: 'flex',
          alignItems: 'center',
          gap: '20px'
        }}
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
              transition: 'width 0.8s cubic-bezier(0.25, 0.46, 0.45, 0.94)'
            }}
          />
        </div>
      </div>
    </Box>
  );
};

export default TestimoniosCarousel;
