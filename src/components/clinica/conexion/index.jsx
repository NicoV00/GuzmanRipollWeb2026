import { useEffect, useRef } from "react"
import { gsap } from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"
import { Box, Typography } from "@mui/material"
import { T_DISPLAY, T_BODY, T_LABEL } from "../typeScale";

gsap.registerPlugin(ScrollTrigger)

export default function Conexion() {
  const humanConnectionTitleRef = useRef(null)
  const pointsRef = useRef([])

  useEffect(() => {
    pointsRef.current = pointsRef.current.slice(0, 3)

    const elements = [humanConnectionTitleRef.current, ...pointsRef.current]

    elements.forEach((el, index) => {
      if (!el) return

      gsap.fromTo(
        el,
        { opacity: 0, y: 50 },
        {
          opacity: 1,
          y: 0,
          duration: 1,
          ease: "power3.out",
          scrollTrigger: {
            trigger: el,
            start: "top 85%",
            toggleActions: "play none none none"
          },
          delay: index * 0.1
        }
      )
    })

    return () => {
      ScrollTrigger.getAll().forEach(trigger => trigger.kill())
    }
  }, [])

  const humanConnectionPoints = [
    {
      title: "Escucha activa",
      description: "Cada tratamiento empieza con una escucha empática. Entendemos tus necesidades y objetivos, construyendo confianza desde el primer encuentro."
    },
    {
      title: "Precisión con inteligencia",
      description: "Usamos tecnología avanzada e inteligencia artificial para planificar cada detalle, elevando desde lo más importante: el cuidado humano."
    },
    {
      title: "Resultados a medida",
      description: "Cada cuerpo es único, por lo que diseñamos soluciones personalizadas que combinan técnica, estética y conexión emocional."
    }
  ]

  return (
    <>
      <Box sx={{
        gridColumn: { xs: '1 / 13', md: '1 / 6' },
        position: "relative",
        height: { xs: "74vh", md: "122vh" },
        maxHeight: { md: "980px" },
        marginTop: 0,
        marginBottom: { xs: 6, md: 0 },
        marginLeft: "20px",   // en escritorio rompe el margen de la página y se estira hacia la izquierda
        marginRight: { xs: "20px", md: 0 },   // mismo margen a los dos lados en teléfono
        zIndex: 1,
        order: { xs: 1, md: 1 },
      }}>
        <Box sx={{
          borderRadius: "8px",
          overflow: "hidden",
          height: "100%",
          backgroundImage: 'url("/images/conexion.webp")',
          backgroundSize: "cover",
          backgroundPosition: "center",
        }} />
      </Box>

      <Box sx={{
        gridColumn: { xs: '1 / 13', md: '7 / 13' },
        zIndex: 1,
        order: { xs: 2, md: 2 },
        px: { xs: "20px", md: "var(--page-x)" },
        py: { xs: 2, md: 0 },
        display: "grid",
        gridTemplateColumns: { md: "repeat(6, 1fr)" },
        columnGap: "20px",
        height: "auto",
        pt: { md: 0 }
      }}>
        <Box component="section" sx={{
          gridColumn: "1 / 7",
          display: "flex",
          flexDirection: "column",
        }}>
          <Typography
            ref={humanConnectionTitleRef}
            variant="h2"
            sx={{
              ...sectionTitle,
              px: 0,
              whiteSpace: "nowrap",
              mt: { md: "24px" },   // apenas por debajo del borde de la foto
              mb: { xs: 5, md: "clamp(64px, 6.25vw, 120px)" },
              textAlign: "left"
            }}
          >
            Conexión humana
          </Typography>

          <Box sx={{ display: "flex", flexDirection: "column", gap: { xs: 6, md: 8 } }}>
            {humanConnectionPoints.map((point, index) => (
              <Box
                key={index}
                ref={el => pointsRef.current[index] = el}
                sx={{
                  /* teléfono: grilla de 4 (número en la 1, texto de la 2 a la 4); escritorio: 6 dentro de su columna */
                  display: "grid",
                  gridTemplateColumns: { xs: "repeat(4, minmax(0, 1fr))", md: "repeat(6, 1fr)" },
                  columnGap: { xs: "16px", md: "20px" },
                  px: 0,
                  alignItems: "start"
                }}>
                <Typography variant="body1" sx={{ ...pointNumberStyle, minWidth: 0, gridColumn: "1 / 2", textAlign: "left" }}>
                  0{index + 1}
                </Typography>
                <Box sx={{ gridColumn: { xs: "2 / 5", md: "2 / 7" }, display: "flex", flexDirection: "column", gap: { xs: 2, md: 2.5 } }}>
                  <Typography variant="h3" sx={{ ...pointTitleStyle, mt: "2px" }}>
                    {point.title}
                  </Typography>
                  <Typography variant="body1" sx={pointDescriptionStyle}>
                    {point.description}
                  </Typography>
                </Box>
              </Box>
            ))}
          </Box>
        </Box>
      </Box>
    </>
  )
}

const sectionTitle = {
  ...T_DISPLAY,
  color: "text.primary",
  textAlign: "left"
}

const pointNumberStyle = {
  ...T_LABEL,
  color: "rgba(0,0,0,0.37)",
  minWidth: "60px",
  display: "inline-block"
}

const pointTitleStyle = {
  ...T_LABEL,
  color: "#000",
  display: "inline-block",
  textAlign: "left"
}

const pointDescriptionStyle = {
  ...T_BODY,
  mt: 1,
  color: "rgba(0,0,0,0.5)",
  textAlign: "left",
  maxWidth: "520px",
}
