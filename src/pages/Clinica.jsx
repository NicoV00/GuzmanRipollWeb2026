"use client"

import React, { useEffect, useRef } from "react"
import { Box, Grid, Typography, IconButton } from "@mui/material"
import { useLocation } from "react-router-dom"
import { gsap } from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"
import useSEO from "../hooks/useSEO"
import { PAGE_SEO } from "../seo/seo";

import { BlurText } from "../components/animations/BlurScrollEffect"
import "../components/animations/blur-scroll-effect.css"
import Footer from "../components/UI/Footer"
import About from "../components/clinica/about"
import Conexion from "../components/clinica/conexion"
import { PurposeSection } from "../components/clinica/PurposeSection"
import ScrollEdge from "../components/UI/ScrollEdge";

gsap.registerPlugin(ScrollTrigger)

export default function Clinica({ id }) {
  const location = useLocation()
  const heroContainerRef = useRef(null)
  const stickyTextRef = useRef(null)
  const imageRef = useRef(null)
  const headlineRef = useRef(null)
  const framesRef = useRef(null)

  useSEO(PAGE_SEO["/clinica"]);

  useEffect(() => {
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      const frames = gsap.utils.toArray("[data-clinic-frame]", framesRef.current);
      frames.slice(0, -1).forEach((frame, index) => {
        gsap.to(frame, {
          opacity: 0.8,
          ease: "none",
          scrollTrigger: { trigger: frames[index + 1], start: "top bottom", end: "top 20%", scrub: true },
        });
      });
      const photo = framesRef.current.querySelector("[data-clinic-photo]");
      if (photo) gsap.fromTo(photo, { yPercent: -6 }, { yPercent: 6, ease: "none", scrollTrigger: { trigger: photo.parentElement, start: "top bottom", end: "bottom top", scrub: true } });
    });
    return () => media.revert();
  }, []);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location.pathname]);


  useEffect(() => {
    if (!heroContainerRef.current || !stickyTextRef.current || !imageRef.current) return;

    let mm = gsap.matchMedia();

    mm.add("(min-width: 900px)", () => {
      ScrollTrigger.create({
        trigger: imageRef.current,
        start: "top 100px", // Precise start to match headline spacing better
        end: () => `bottom ${100 + stickyTextRef.current.offsetHeight}px`, // Ends precisely when image bottom aligns with text bottom
        pin: stickyTextRef.current,
        pinSpacing: false,
        scrub: true,
        anticipatePin: 1,
        invalidateOnRefresh: true,
      });
    });

    return () => mm.revert();
  }, []);

  // Intro Animation useEffect
  useEffect(() => {
    const timer = setTimeout(() => {
      const tl = gsap.timeline({ defaults: { ease: "power3.out", duration: 1.2 } })

      tl.fromTo(headlineRef.current,
        { opacity: 0, y: 30 },
        { opacity: 1, y: 0, delay: 0.2 }
      )
        .fromTo(stickyTextRef.current,
          { opacity: 0, y: 20 },
          { opacity: 1, y: 0 },
          "-=0.8"
        )
        .fromTo(imageRef.current,
          { opacity: 0, y: 20 },
          { opacity: 1, y: 0 },
          "-=1"
        )
    }, 100)

    return () => clearTimeout(timer)
  }, []);

  const logos = [
    { src: '/images/logo-apaisado.png', alt: 'FILACP — Federación Ibero Latinoamericana de Cirugía Plástica' },
    { src: '/images/logo-scpreu.png', alt: 'SCPREU — Sociedad de Cirugía Plástica y Reconstructiva del Uruguay' },
    { src: '/images/alam-logo.webp', alt: 'ALAM — Asociación Latinoamericana de Microcirugía', size: 78 },
  ];

  /* Grano fino y fijo como el del shader (mismo carácter de arena) + un velo azul noche muy suave:
     lleva la foto hacia la estética del resto del sitio sin que se note como filtro */
  const imageGrainSx = {
    position: "absolute",
    inset: 0,
    pointerEvents: "none",
    backgroundImage: `linear-gradient(180deg, rgba(3, 10, 25, 0.06), rgba(3, 10, 25, 0.12)), url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160' viewBox='0 0 160 160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='1.15' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix type='saturate' values='0'/%3E%3C/filter%3E%3Crect width='160' height='160' filter='url(%23n)'/%3E%3C/svg%3E")`,
    backgroundSize: "100% 100%, 160px 160px",
    mixBlendMode: "overlay",
    opacity: 0.32,
  };

  return (
    <Box id={id} sx={{
      position: "relative",
      width: "100%",
      maxWidth: "100vw",
      zIndex: 1
    }}>

      <Box sx={{
        width: "100%",
        maxWidth: "100vw",
        // Clip horizontal overflow without creating a nested vertical scroller.
        overflowX: "clip",
        zIndex: 0,
      }}>

        <Box
          ref={heroContainerRef}
          sx={{
            position: "relative",
            zIndex: 1,
            isolation: "isolate",
            pt: { xs: "160px", md: "220px" },
            pb: { xs: "64px", md: "100px" },
            px: { xs: "20px", md: "70px" },
            backgroundColor: "#FAFFFF",
            width: "100%",
            textAlign: "left"
          }}
        >
          {/* Big Bold Headline */}
          <Typography
            ref={headlineRef}
            variant="h1"
            sx={{
              fontFamily: "Poppins, sans-serif",
              // misma escala que la frase grande de la home (hero y "Clínica")
              // teléfono: más grande y con más peso para que la frase tenga presencia
              fontSize: { xs: "clamp(29px, 8.2vw, 36px)", sm: "36px", md: "clamp(36px, 3.9vw, 72px)" },
              fontWeight: 500,
              // a 1.0 la "g" de "cirugía" tocaba la línea de abajo: Poppins tiene descendentes largos
              lineHeight: { xs: 1.1, md: 1.1 },
              color: "#111",
              mb: { xs: "40px", md: "40px" },
              letterSpacing: "-0.04em",
              textWrap: "pretty",
              maxWidth: "1100px",
              textAlign: "left",
              opacity: 0,
            }}
          >
            Somos la clínica de cirugía mamaria que rehumaniza la medicina estética.
          </Typography>

          <Box sx={{
            display: "grid",
            gridTemplateColumns: { xs: "1fr", md: "repeat(12, 1fr)" },
            gap: { xs: "40px", md: "0" },
            alignItems: "start",
            position: "relative"
          }}>
            {/* Left Column: GSAP Pinned Paragraph */}
            <Box
              ref={stickyTextRef}
              sx={{
                gridColumn: { xs: "1 / -1", md: "1 / 7" },
                opacity: 0,
                order: { xs: 2, md: 0 }, // Subtext last on mobile
              }}
            >
              <Typography component="div" sx={{
                "& p": { m: 0 },
                "& p + p": { mt: "1em" },
                fontFamily: "Poppins, sans-serif",
                // mismo texto secundario que la home
                fontSize: { xs: "17px", md: "18px", lg: "20px" },
                lineHeight: 1.4,
                letterSpacing: "-0.01em",
                textWrap: "pretty",
                color: "#26262b",
                fontWeight: 500,
                textAlign: "left",
                maxWidth: { md: "520px" }
              }}>
                <p>
                  Como expertos en cirugía mamaria, ofrecemos tratamientos personalizados que combinan precisión tecnológica con un cuidado humano excepcional. Creemos que una decisión informada empieza con tiempo para escuchar: en cada consulta conversamos sobre tus inquietudes, tus expectativas y las alternativas, para construir juntos un plan que respete tu anatomía.
                </p>
                <p>
                  La tecnología nos ayuda a planificar con mayor precisión y a mostrarte las posibilidades antes de decidir. Lo esencial sigue siendo el vínculo humano: un equipo cercano que te acompaña y cuida cada etapa, desde la primera consulta hasta los controles posteriores.
                </p>
              </Typography>
            </Box>

            {/* Right Column: Large Image */}
            <Box
              ref={imageRef}
              sx={{
                gridColumn: { xs: "1 / -1", md: "7 / 13" },
                opacity: 0,
                order: { xs: 1, md: 0 }, // Image after title on mobile
              }}
            >
              <Box sx={{
                width: "100%",
                height: { xs: "380px", md: "740px" },
                overflow: "hidden",
                borderRadius: "2px",
                position: "relative"
              }}>
                <img
                  src="/images/clinic1.webp"
                  alt="Clínica Guzmán Ripoll"
                  style={{
                    width: "100%",
                    height: "100%",
                    objectFit: "cover"
                  }}
                />
                <Box
                  aria-hidden="true"
                  sx={imageGrainSx}
                />
              </Box>
            </Box>
          </Box>
        </Box>

        {/* Content Container for following sections */}
        <Box ref={framesRef} sx={{
          position: "relative",
          zIndex: 1,
          mt: 0,
          display: "grid",
          backgroundColor: "#FAFFFF",
          gridTemplateColumns: "repeat(12, 1fr)",
          marginInline: 0,
          columnGap: { xs: "16px", md: "20px" },
          "& > section": {
            gridColumn: "1 / -1",
          },
        }}>
          {/* 01 NUESTRO PROPÓSITO */}
          <Box data-clinic-frame sx={{ gridColumn: "1 / -1", position: "relative", minHeight: { xs: "100svh", md: "100svh" }, pb: { xs: "96px", md: "140px" }, clipPath: "inset(-3px 0 -3px 0)" /* recorta como overflow hidden, pero deja 3px arriba y abajo para los bordes (ScrollEdge) */, isolation: "isolate", bgcolor: "#111", px: { xs: "20px", md: "70px" }, display: "grid", alignItems: "start", pt: { xs: "64px", md: "100px" } }}>
            {/* fondo recortado al bloque: la foto sobresale por el parallax y, si llegaba al borde de
                arriba, su filo antialiaseado se mezclaba con el del ScrollEdge y dejaba una fila gris */}
            <Box aria-hidden="true" sx={{ position: "absolute", inset: 0, overflow: "hidden", zIndex: -1, pointerEvents: "none" }}>
              <Box component="img" data-clinic-photo src="/images/grande.webp" alt="" sx={{ position: "absolute", inset: "-10% 0", width: "100%", height: "120%", objectFit: "cover", filter: "grayscale(1) brightness(.55)" }} />
              <Box sx={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(0,0,0,.68), rgba(0,0,0,.18) 75%)" }} />
              <Box sx={{ ...imageGrainSx, opacity: 0.45 }} />
            </Box>
            {/* mismo borde con rampa que el bloque de contacto de la home: se invierte al scrollear */}
            <ScrollEdge edge="top" mode="invert" color="#FAFFFF" height={{ base: 10, md: "clamp(12px, 0.95vw, 18px)" }} x1={130} ramp={85} k={14} />
            <PurposeSection dark />
            {/* abajo: arranca con la rampa y termina recto (como el final del hero de la home) */}
            <ScrollEdge edge="bottom" mode="flatten" color="#FAFFFF" height={{ base: 10, md: "clamp(12px, 0.95vw, 18px)" }} x1={130} ramp={85} k={14} />
          </Box>

          {/* 02 LIDERAZGO — Dr. Guzmán Ripoll (imagen del cirujano) */}
          <Box data-clinic-frame sx={{ gridColumn: "1 / -1", display: "grid", gridTemplateColumns: "repeat(12, 1fr)", columnGap: "20px", minHeight: "100svh", alignContent: "center", transformOrigin: "center top", position: "relative", bgcolor: "#FAFFFF", px: { xs: "20px", md: "70px" }, pt: { xs: "64px", md: "120px" } }}><About /></Box>

          {/* LOGO GRID - Logos separados con gutter entre ellos */}
          <Box sx={{
            gridColumn: { xs: '1 / 13', md: '1 / 13' },
            zIndex: 1,
            width: '100%',
            px: { xs: "20px", md: "70px" },
            pt: { xs: "48px", md: "72px" },
            pb: { xs: "72px", md: "120px" },
            backgroundColor: "#FAFFFF",
          }}>
            {/* Eyebrow numerado — número y título pegados (como 02 LIDERAZGO) */}
            <Box sx={{
              display: "flex",
              alignItems: "baseline",
              gap: "10px",
              mb: { xs: "18px", md: "24px" },
            }}>
              <Typography component="span" sx={{
                fontFamily: "Poppins, sans-serif",
                fontSize: { xs: "16px", md: "20px" },
                fontWeight: 600,
                color: "rgba(0, 0, 0, 0.37)",
                lineHeight: 1.2,
              }}>
                03
              </Typography>
              <Typography component="span" sx={{
                fontFamily: "Poppins, sans-serif",
                fontSize: { xs: "16px", md: "20px" },
                fontWeight: 600,
                color: "black",
                textTransform: "uppercase",
                letterSpacing: "0.01em",
                lineHeight: 1.2,
              }}>
                SOCIEDADES QUE INTEGRA
              </Typography>
            </Box>
            <Box sx={{
              display: "grid", gridTemplateColumns: { xs: "repeat(3, minmax(0, 1fr))", md: "repeat(3, minmax(0, 1fr))" },
              borderTop: "1px solid rgba(15,23,42,.12)", borderBottom: "1px solid rgba(15,23,42,.12)",
            }}>
              {logos.map((logo, index) => (
                <Box key={logo.src} sx={{
                  minHeight: { xs: 108, md: 150 }, display: "flex", alignItems: "center",
                  justifyContent: "center", p: { xs: "12px", md: "24px" },
                  borderLeft: index ? "1px solid rgba(15,23,42,.1)" : 0,
                }}>
                  <img src={logo.src} alt={logo.alt} loading="lazy" decoding="async"
                    style={{ maxHeight: logo.size || 46, maxWidth: "100%", width: "auto", height: "auto", objectFit: "contain", mixBlendMode: "multiply" }} />
                </Box>
              ))}
            </Box>
          </Box>

          <Conexion />

          {/* Aire antes de Conexion (por su order 0 la grilla lo ubica antes de Conexion) */}
          

          {/* Aire antes del footer. order 3: Conexion usa order 1/2, así este queda al final */}
          <Box sx={{ gridColumn: "1 / -1", order: 3, height: { xs: "120px", md: "200px" } }} />
        </Box>
      </Box>

      <Box sx={{ position: "relative", zIndex: 100 }}>
        <Footer />
      </Box>
    </Box>
  )
}
