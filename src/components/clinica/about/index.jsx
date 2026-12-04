import { useEffect, useRef } from "react"
import { gsap } from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"
import { Box, Typography } from "@mui/material"
import { T_DISPLAY, T_BODY, T_LABEL } from "../typeScale";

gsap.registerPlugin(ScrollTrigger)

export default function About() {
  const doctorTitleRef = useRef(null)
  const labelRef = useRef(null)
  const contentRef = useRef(null)
  const doctorImageRef = useRef(null)

  const imageGrainSx = {
    position: "absolute",
    inset: 0,
    pointerEvents: "none",
    opacity: 0.13,
    mixBlendMode: "multiply",
    backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='140' height='140' viewBox='0 0 140 140'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='140' height='140' filter='url(%23n)' opacity='0.45'/%3E%3C/svg%3E")`,
    backgroundSize: "140px 140px",
  }

  useEffect(() => {
    const elements = [
      { ref: doctorTitleRef, y: 50 },
      { ref: labelRef, y: 50 },
      { ref: contentRef, y: 50 }
    ]

    const animations = elements.map((el, index) =>
      gsap.fromTo(
        el.ref.current,
        { opacity: 0, y: el.y },
        {
          opacity: 1,
          y: 0,
          duration: 1,
          ease: "power3.out",
          scrollTrigger: {
            trigger: el.ref.current,
            start: "top 85%",
            toggleActions: "play none none none"
          },
          delay: index * 0.1 // Adding stagger
        }
      )
    )

    // Parallax effect for doctor image
    let imageAnimation;
    if (doctorImageRef.current) {
      imageAnimation = gsap.to(doctorImageRef.current, {
        y: -100,
        ease: "none",
        scrollTrigger: {
          trigger: doctorImageRef.current,
          start: "top bottom",
          end: "bottom top",
          scrub: 1.5,
        }
      })
    }

    return () => {
      animations.forEach(anim => { anim.scrollTrigger?.kill(); anim.kill() })
      imageAnimation?.scrollTrigger?.kill()
      imageAnimation?.kill()
    }
  }, [])

  return (
    <>
      <Box sx={{
        gridColumn: { md: "1 / 4" },
        display: { xs: "none", md: "flex" },
        alignItems: "flex-start",
      }}>
        <svg viewBox="0 0 24 24" width="72" height="72" fill="none" aria-hidden="true"><path d="M6 12H18M18 12L13 7M18 12L13 17" stroke="#000" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
      </Box>
      {/* Título principal - Ahora PRIMERO */}
      <Box sx={{
        gridColumn: { xs: '1 / 13', md: '4 / 13' },
        display: "flex",
        flexDirection: "column",
        textAlign: "start",
        mb: { xs: "40px", md: "80px" },
      }}>
        <Typography ref={doctorTitleRef} variant="h2" sx={{ ...doctorTitleStyle, textWrap: "balance" }}>
          Líderes en cirugía mamaria estética y reconstructiva.
        </Typography>
      </Box>

      {/* Row 2: Label (Left) + Content (Right) */}

      {/* 02 LIDERAZGO */}
      <Box
        ref={labelRef}
        sx={{
          py: { xs: 0, md: 0 },
          mb: { xs: "20px", md: 0 },
          gridColumn: { xs: "1 / 13", md: "4 / 7" }, // Left column
          zIndex: 1,
          display: "flex",
          alignItems: "baseline",
          gap: "10px"
        }}
      >
        <Typography component="span" sx={{ fontFamily: "Poppins", fontSize: { xs: "16px", md: "20px" }, fontWeight: 600, color: "rgba(0,0,0,.45)", lineHeight: 1.2 }}>02</Typography>
        <Typography component="span" sx={{
          fontFamily: "Poppins, sans-serif",
          fontSize: { xs: "16px", md: "20px" },
          fontWeight: 600,
          color: "black",
          textTransform: "uppercase",
          letterSpacing: "0.01em",
          lineHeight: 1.2
        }}>
          LIDERAZGO
        </Typography>
      </Box>

      {/* Contenido Dr. Guzman Ripoll */}
      <Box
        ref={contentRef}
        sx={{
          gridColumn: { xs: '1 / 13', md: '7 / 11' }, // Right column
          display: "flex",
          flexDirection: "column",
          textAlign: "start",
          zIndex: 1,
        }}>
        <Box component="section" sx={{
          pt: { xs: "20px", md: 0 }, 
          pb: { xs: "40px", md: 20 },
          width: "100%",
        }}>
          <Typography variant="body1" sx={{
            ...T_LABEL,
            color: "black",
            mb: { xs: "15px", md: 2 },
            lineHeight: 1.2,
          }}>
            Dr. Guzman Ripoll
          </Typography>

          <Typography variant="body1" sx={{ ...bodyTextStyle, mt: 0 }}>
            El Dr. Guzman Ripoll es un Cirujano Plástico, Reconstructivo y Estético certificado con títulos de Doctor en Medicina (CLAEH, Uruguay), Especialista en Cirugía Plástica, Reparadora y Estética (Universidad de la República, Uruguay) y Maestría en Cirugía Mamaria, Reconstructiva y Estética (Universitat de Barcelona).
          </Typography>
          <Typography variant="body1" sx={{ ...bodyTextStyle, mt: { xs: "20px", md: 2 } }}>
            En la actualidad se dedica principalmente a realizar cirugías mamarias estéticas y reconstructivas, así como también cirugías de remodelamiento corporal, siendo el único especialista en Uruguay en utilizar la lipoaspiración VASER.
          </Typography>
          <Typography variant="body1" sx={{ ...bodyTextStyle, mt: { xs: "20px", md: 2 } }}>
            Su enfoque se centra en ofrecer a los pacientes los mejores tratamientos y resultados posibles, manteniendo altos estándares de calidad y cuidado. Su dedicación a la formación y la mejora continua le permite cumplir con los más altos estándares de excelencia en su práctica profesional.
          </Typography>
        </Box>
      </Box>

      {/* Imagen del doctor */}
      <Box sx={{
        mt: { xs: 2, md: 3 },
        mb: { xs: "60px", md: 10 },
        // mismo radio que el resto de las imágenes de la página; caja con proporción fija para que el parallax no deje hueco
        borderRadius: "8px",
        overflow: "hidden",
        clipPath: "inset(0 round 8px)",
        aspectRatio: { xs: "4 / 5", md: "3 / 4" },
        gridColumn: { xs: '1 / 13', md: '7 / 11' },
        zIndex: 1,
        height: "auto",
        width: "100%",
        position: "relative",
      }}>
        <img
          ref={doctorImageRef}
          src="/images/clinica3.webp"
          alt="Dr. Guzman Ripoll"
          loading="lazy"
          decoding="async"
          style={{
            width: "100%",
            height: "calc(100% + 110px)",   // sobra abajo: al subir 100px con el scroll no queda espacio vacío
            display: "block",
            objectFit: "cover",
            objectPosition: "center top"
          }}
        />
        <Box
          aria-hidden="true"
          sx={imageGrainSx}
        />
      </Box>
    </>
  );
}


const doctorTitleStyle = {
  ...T_DISPLAY,
  color: "text.primary",
  textAlign: "left"
}

const bodyTextStyle = {
  ...T_BODY,
  color: "#5f6368",
  paddingRight: { xs: "0px", md: "0px" },
  maxWidth: "100%",
  wordWrap: "break-word",
  overflowWrap: "break-word"
}
