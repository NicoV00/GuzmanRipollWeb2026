"use client"

import React, { useRef, useLayoutEffect, useState, useEffect, useMemo } from "react"
import { useParams, Link as RouterLink } from "react-router-dom"
import { fetchProcedimiento, fetchProcedimientos, mergeProcedimiento } from "../lib/sanity"
import { gsap } from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"
import { Box, Typography } from "@mui/material"
import { Sparkles, ShieldCheck, HeartPulse, Users, Cpu, Check } from "lucide-react"
import useSEO from "../hooks/useSEO"
import { procedimientoSEO } from "../seo/seo"
import { procedimientosData, procedimientosPrincipales, procedimientoPath, numberFromParam } from "../data/procedimientos"

import GrainFlowBackground from "../components/UI/GrainFlowBackground"
import { TechFooter } from "./HomeTechChrome"
import "./HomeTech.css"
import ProcessSteps from "../components/procedimientos/ProcessSteps.tsx"
import BeforeAfterSlider from "../components/procedimientos/BeforeAfterSlider"
import HowWeEvaluate from "../components/procedimientos/HowWeEvaluate"
import Faq from "../components/home/faq"
import AskAI from "../components/home/AskAI"

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger)
}



const allProcedures = procedimientosPrincipales

const benefitsData = [
  { title: "Resultados Naturales", description: "Utilizamos técnicas quirúrgicas avanzadas orientadas a lograr resultados armoniosos y proporcionados. Cada procedimiento se planifica con precisión para respetar la anatomía y las expectativas del paciente." },
  { title: "Seguridad Certificada", description: "Todos los procedimientos se realizan bajo los más altos estándares de calidad y seguridad. Contamos con protocolos estrictos, equipamiento de última generación e instalaciones habilitadas." },
  { title: "Recuperación Optimizada", description: "Diseñamos protocolos de recuperación personalizados para cada paciente. El seguimiento postoperatorio continuo permite una vuelta a las actividades de forma segura y cómoda." },
  { title: "Atención Personalizada", description: "Cada procedimiento es único porque cada paciente lo es. Desde la primera consulta adaptamos el plan quirúrgico a tus objetivos, contexto y expectativas reales." },
  { title: "Tecnología de Vanguardia", description: "Incorporamos equipamiento de última generación para elevar la precisión y los resultados de cada intervención quirúrgica personalizada." }
]

export default function ProcedimientoDetalle() {
  const { slug } = useParams()
  const id = numberFromParam(slug) || "01"
  // Las páginas por cirugía (ej. aumento mamario) heredan pill activa y pasos del proceso de su madre.
  const parentId = procedimientosData[id]?.parent || id
  // Crisalix (simulación 3D) solo aplica a aumento mamario y a la página general de cirugía mamaria.
  const usaCrisalix = id === "01" || id === "01a"
  const containerRef = useRef(null)
  const heroImageRef = useRef(null)
  const leftColumnRef = useRef(null)
  const secondaryImageWrapRef = useRef(null)

  const fallback = procedimientosData[id] || procedimientosData["01"]
  const [procedimiento, setProcedimiento] = useState(fallback)
  const [procedimientos, setProcedimientos] = useState(allProcedures)
  const [secondaryImageHeight, setSecondaryImageHeight] = useState(null)

  const seo = useMemo(() => procedimientoSEO(id, procedimiento), [id, procedimiento])
  useSEO(seo || {})

  // Trae los datos frescos de Sanity y los mezcla sobre el texto/imagen actual.

  // Si Sanity no responde o un campo está vacío, se queda el contenido del sitio.
  useEffect(() => {
    let active = true
    // Cambio INSTANTÁNEO al contenido local; Sanity refina después sin bloquear la navegación.
    setProcedimiento(fallback)
    fetchProcedimiento(id).then((doc) => {
      if (active && doc) setProcedimiento(mergeProcedimiento(doc, fallback))
    })
    return () => { active = false }
  }, [id])

  // Lista de procedimientos para las pills de navegación (con fallback al set actual).
  useEffect(() => {
    let active = true
    fetchProcedimientos().then((docs) => {
      if (!active || !docs.length) return
      setProcedimientos(
        docs.map((d) => mergeProcedimiento(d, procedimientosData[d.number] || {}))
      )
    })
    return () => { active = false }
  }, [])

  // Iguala la altura de la imagen secundaria a la de la columna izquierda (imagen + cards),
  // asi ambas columnas terminan exactamente en el mismo punto en desktop.
  useEffect(() => {
    if (!procedimiento?.secondaryImageSrc) return
    const leftEl = leftColumnRef.current
    const imgWrapEl = secondaryImageWrapRef.current
    if (!leftEl || !imgWrapEl) return

    const syncHeight = () => {
      if (window.innerWidth < 900) {
        setSecondaryImageHeight(null)
        return
      }
      const leftBottom = leftEl.getBoundingClientRect().bottom
      const imgTop = imgWrapEl.getBoundingClientRect().top
      const height = leftBottom - imgTop
      if (height > 100) setSecondaryImageHeight(height)
    }

    syncHeight()
    const observer = new ResizeObserver(syncHeight)
    observer.observe(leftEl)
    window.addEventListener("resize", syncHeight)
    return () => {
      observer.disconnect()
      window.removeEventListener("resize", syncHeight)
    }
  }, [procedimiento])

  useLayoutEffect(() => {
    window.scrollTo(0, 0)
    const ctx = gsap.context(() => {
      if (heroImageRef.current) {
        gsap.fromTo(heroImageRef.current,
          { clipPath: "inset(25% 20% 25% 20%)", scale: 1.1 },
          {
            clipPath: "inset(0% 0% 0% 0%)",
            scale: 1,
            duration: 1.5,
            ease: "power3.inOut",
            delay: 0.1
          }
        )
      }

      // Orden de entrada por IMPORTANCIA, no por posición en el DOM:
      // título (h1) → catchphrase (descripción) → meta (nº/categoría) → nav pills.
      // Las pills están más arriba pero son lo menos importante, así que entran últimas.
      const revealEls = gsap.utils.toArray(".hero-text-reveal")
        .sort((a, b) => Number(a.dataset.revealOrder) - Number(b.dataset.revealOrder))
      gsap.fromTo(revealEls,
        { y: 50, opacity: 0 },
        { y: 0, opacity: 1, duration: 1, stagger: 0.1, ease: "power3.out", delay: 0.5 }
      )

    }, containerRef)
    return () => ctx.revert()
  }, [id])

  if (!procedimiento) return <Box>No encontrado</Box>

  // Procedimientos relacionados — links internos (mismo estilo de pill que "Consultar").
  // En la página general de Cirugía Mamaria van arriba de todo; en el resto, al final de la columna.
  const relacionadosBlock = procedimiento.relacionados?.some((n) => procedimientosData[n]) ? (
    <Box>
              <Typography variant="h3" sx={{
                fontFamily: "Poppins", fontSize: { xs: "16px", md: "18px" }, fontWeight: 600, mb: 1.5, textAlign: "left",
              }}>
                {procedimiento.relacionadosTitulo || "Procedimientos relacionados"}
              </Typography>
              <Box sx={{ display: "flex", flexWrap: "wrap", gap: "8px", justifyContent: "flex-start" }}>
                {procedimiento.relacionados.filter((n) => procedimientosData[n]).map((n) => (
                  <Box
                    key={n}
                    component={RouterLink}
                    to={procedimientoPath(n)}
                    sx={{
                      height: 42,
                      display: "inline-flex",
                      alignItems: "center",
                      px: "18px",
                      borderRadius: "100px",
                      backgroundColor: "rgba(0,0,0,0.045)",
                      fontFamily: "Poppins, sans-serif",
                      fontSize: { xs: "14px", md: "15px" },
                      fontWeight: 400,
                      color: "rgba(0,0,0,0.7)",
                      letterSpacing: "-0.01em",
                      whiteSpace: "nowrap",
                      textDecoration: "none",
                      WebkitTapHighlightColor: "transparent",
                      transition: "background-color .25s cubic-bezier(.22,1,.36,1), transform .25s cubic-bezier(.22,1,.36,1)",
                      "&:hover": { backgroundColor: "rgba(0,0,0,0.075)" },
                      "&:active": { transform: "scale(0.975)" },
                      "&:focus-visible": { outline: "2px solid #0081C7", outlineOffset: "3px" },
                    }}
                  >
                    {procedimientosData[n].title}
                  </Box>
                ))}
              </Box>
            </Box>
  ) : null

  return (
    <Box ref={containerRef} sx={{ backgroundColor: "#FAFFFF", minHeight: "100vh" }}>

      {/* ─── HERO SECTION ──────────────────────── */}
      <Box sx={{
        pt: { xs: 15, md: 20 },
        pb: { xs: 6, md: 8 },
        px: { xs: "20px", md: "70px" },
      }}>
        {/* ─── Procedure Nav: pestañas de texto con subrayado (mismo patrón que Tecnología y el menú) ─── */}
        <Box className="hero-text-reveal" data-reveal-order="4" component="nav" aria-label="Procedimientos" sx={{
          display: "flex",
          gap: { xs: "20px", md: "32px" },
          mb: { xs: 5, md: 6 },
          overflowX: "auto",
          scrollbarWidth: "none",
          "&::-webkit-scrollbar": { display: "none" },
        }}>
          {/* las 4 pestañas de la web (abdominoplastia no va); sin línea de fondo, solo el texto */}
          {["01", "01a", "02", "06"].map((n) => procedimientosData[n]).filter(Boolean).map((proc) => {
            const tabIds = ["01", "01a", "02", "06"];
            const on = proc.number === id || (!tabIds.includes(id) && proc.number === parentId);
            return (
              <Box
                key={proc.number}
                component={RouterLink}
                to={procedimientoPath(proc.number)}
                aria-current={on ? "page" : undefined}
                sx={{
                  flexShrink: 0, textTransform: "uppercase",
                  pb: "4px",
                  textDecoration: "none",
                  whiteSpace: "nowrap",
                  fontFamily: "Poppins, sans-serif",
                  fontSize: { xs: "14px", md: "15px" },
                  fontWeight: 500,
                  letterSpacing: "-0.01em",
                  color: on ? "#111" : "rgba(0,0,0,0.45)",
                  WebkitTapHighlightColor: "transparent",
                  transition: "color 200ms ease-out, border-color 200ms ease-out",
                  "@media (hover: hover) and (pointer: fine)": {
                    "&:hover": { color: on ? "#111" : "rgba(0,0,0,0.75)" },
                  },
                }}
              >
                {proc.title}
              </Box>
            );
          })}
        </Box>

        <Box sx={{
          position: "relative", isolation: "isolate", overflow: "hidden", bgcolor: "#07111c",
          display: "grid", gridTemplateColumns: { xs: "1fr", md: "3fr 2fr" },
          gap: { xs: 4, md: 6 }, p: { xs: "24px", md: "56px" }, borderRadius: "12px",
          minHeight: { md: "440px" }, alignContent: "space-between",
        }}>
          <Box aria-hidden="true" sx={{ position: "absolute", inset: 0, zIndex: -1 }}>
            <GrainFlowBackground muted level={0.38} timeOffset={18} />
          </Box>
        {/* Number & Category */}
        <Box sx={{ display: "flex", alignItems: "baseline", gap: 2, mb: 0, gridColumn: "1 / -1" }} className="hero-text-reveal" data-reveal-order="3">
          <Typography sx={{
            fontFamily: "Poppins", fontSize: { xs: "16px", md: "20px" }, fontWeight: 600, lineHeight: 1.2, color: "rgba(245,247,251,0.45)", fontVariantNumeric: "tabular-nums"
          }}>
            /{procedimiento.parent || procedimiento.number}
          </Typography>
          <Typography sx={{
            fontFamily: "Poppins", fontSize: { xs: "16px", md: "20px" }, fontWeight: 600, lineHeight: 1.2, color: "#f5f7fb", textTransform: "uppercase", letterSpacing: "0.01em"
          }}>
            {procedimiento.category}
          </Typography>
        </Box>

        {/* Title */}
        <Typography variant="h1" className="hero-text-reveal" data-reveal-order="1" sx={{
          fontFamily: "Poppins",
          fontSize: { xs: "clamp(34px, 9.4vw, 44px)", md: "clamp(48px, 4.6vw, 84px)" }, overflowWrap: "anywhere",
          fontWeight: 500,
          lineHeight: 1.04,
          letterSpacing: "-0.04em",
          color: "#f5f7fb",
          maxWidth: "1200px",
          textAlign: "left",
          mb: 0
        }}>
          {procedimiento.title}
        </Typography>

        {/* Subtitle / Catchphrase */}
        <Typography className="hero-text-reveal" data-reveal-order="2" sx={{
          fontFamily: "Poppins",
          fontSize: { xs: "16px", md: "18px" },
          fontWeight: 600,
          textTransform: "uppercase",
          letterSpacing: "0px",
          color: "#f5f7fb", alignSelf: "end",
          maxWidth: "34ch",
          lineHeight: 1.18,
          textWrap: "balance",
          textAlign: "left",
        }}>
          {procedimiento.catchPhrase}
        </Typography>
      </Box>
      </Box>

      {/* ─── MAIN CONTENT GRID ─────────────────── */}
      <Box sx={{
        display: "grid",
        gridTemplateColumns: { xs: "1fr", md: "repeat(12, 1fr)" },
        gap: { xs: 6, md: 4 },
        px: { xs: "20px", md: "70px" },
        pb: { xs: 8, md: 24 }   // teléfono: 64px, el mismo ritmo entre secciones
      }}>
        {/* Left Column: Image (Sticky + Reveal Animation). Si hay comparativa,
            la columna deja de ser sticky y las cards van debajo de la imagen. */}
        <Box ref={leftColumnRef} sx={{
          gridColumn: { xs: "1 / -1", md: "1 / 7" },
          position: { md: "sticky" },
          top: "120px",
          alignSelf: "start",
          display: "flex",
          flexDirection: "column",
          gap: { xs: 2, md: 3 },
        }}>
          <Box sx={{
            width: "100%",
            height: { xs: "300px", md: "58vh" },
            maxHeight: { md: "620px" },
            borderRadius: "16px",
            overflow: "hidden",
            flexShrink: 0,
          }}>
            <Box
              ref={heroImageRef}
              component="img"
              src={procedimiento.imageSrc}
              alt={procedimiento.title}
              fetchPriority="high"
              decoding="async"
              sx={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                objectPosition: procedimiento.imagePosition || "center 35%",
                display: "block",
                clipPath: "inset(25% 20% 25% 20%)",
                transform: "scale(1.1)"
              }}
            />
          </Box>

          {id === "01" && (
            <Box sx={{ display: { xs: "none", md: "block" } }}>
          <Box sx={{
            backgroundColor: "#F0F0F1",
            border: "1px solid rgba(0,0,0,0.04)",
            p: 4,
            borderRadius: "16px",
          }}>
            <Typography variant="h3" sx={{
              fontFamily: "Poppins", fontSize: { xs: "20px", md: "22px" }, fontWeight: 500, mb: 2, textAlign: "left",
            }}>
              Recuperación
            </Typography>
            <Typography sx={{
              fontFamily: "Poppins", fontSize: { xs: "14px", md: "15px" }, lineHeight: 1.7, color: "rgba(0,0,0,0.7)", textAlign: "left",
            }}>
              {procedimiento.recuperacion}
            </Typography>
            {procedimiento.protocolo && (
              <Box sx={{ mt: 2.5, pt: 2.5, borderTop: "1px solid rgba(0,0,0,0.08)" }}>
                <Typography sx={{
                  fontFamily: "Poppins", fontSize: { xs: "14px", md: "15px" }, fontWeight: 600,
                  color: "#111", textAlign: "left",
                }}>
                  {procedimiento.protocolo.label}
                </Typography>
                <Typography sx={{
                  fontFamily: "Poppins", fontSize: { xs: "11px", md: "12px" }, fontWeight: 600,
                  color: "#0081C7", letterSpacing: "0.04em", textAlign: "left", mt: 0.5,
                }}>
                  {procedimiento.protocolo.hashtag}
                </Typography>
              </Box>
            )}
          </Box>
            </Box>
          )}

        </Box>

        {/* Right Column: Details */}
        <Box sx={{
          gridColumn: { xs: "1 / -1", md: "8 / 13" },
          display: "flex",
          flexDirection: "column",
          gap: 5,
          pt: { md: 4 }
        }}>

          {procedimiento.relacionadosTitulo && relacionadosBlock}

          {/* Specs Grid — oculto en Cirugía Mamaria (id "01") porque agrupa todos los procesos */}
          {id !== "01" && (
            <Box sx={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: "24px 16px",
              borderBottom: "1px solid rgba(0,0,0,0.1)",
              pb: 6
            }}>
              {Object.entries(procedimiento.specs).map(([key, value]) => (
                <Box key={key}>
                  <Typography sx={{
                    fontFamily: "Poppins", fontSize: "12px", textTransform: "uppercase",
                    color: "rgba(0,0,0,0.4)", fontWeight: 600, letterSpacing: "0.05em", mb: 0.5,
                    textAlign: "left",
                  }}>
                    {key}
                  </Typography>
                  <Typography sx={{
                    fontFamily: "Poppins", fontSize: "15px", color: "#111", fontWeight: 500,
                    textAlign: "left",
                  }}>
                    {value}
                  </Typography>
                </Box>
              ))}
            </Box>
          )}

          {/* Description */}
          <Box sx={{ borderTop: "1px solid rgba(16,26,59,.14)", pt: 2 }}>
            <Typography variant="h3" sx={{
              fontFamily: "Poppins", fontSize: "14px", textTransform: "uppercase", letterSpacing: ".035em", fontWeight: 600, mb: 1.5, textAlign: "left",
            }}>
              Sobre el procedimiento
            </Typography>
            <Typography sx={{
              fontFamily: "Poppins", fontSize: { xs: "15px", md: "16px" }, lineHeight: 1.8, color: "rgba(0,0,0,0.7)", textAlign: "left",
            }}>
              {procedimiento.description}
            </Typography>
          </Box>

          {/* Technique */}
          <Box sx={{ borderTop: "1px solid rgba(16,26,59,.14)", pt: 2 }}>
            <Typography variant="h3" sx={{
              fontFamily: "Poppins", fontSize: "14px", textTransform: "uppercase", letterSpacing: ".035em", fontWeight: 600, mb: 1.5, textAlign: "left",
            }}>
              {procedimiento.comparativa ? "Cómo funciona" : "Técnica Quirúrgica"}
            </Typography>
            <Typography sx={{
              fontFamily: "Poppins", fontSize: { xs: "15px", md: "16px" }, lineHeight: 1.8, color: "rgba(0,0,0,0.7)", textAlign: "left",
            }}>
              {procedimiento.tecnica}
            </Typography>
          </Box>

          {/* Cómo evaluamos tu caso + Consultar — misma línea, mismo estilo de pill */}
          <Box sx={{ mt: -2, display: "flex", flexWrap: { xs: "nowrap", sm: "wrap" }, alignItems: "center", justifyContent: "flex-start", gap: { xs: "6px", sm: "8px" }, textAlign: "left" }}>
            <HowWeEvaluate
              label="Cómo evaluamos tu caso"
              text={`Analizamos tus proporciones, simetría y calidad de piel con planificación digital${usaCrisalix ? " y simulación 3D" : ""} para diseñar un plan quirúrgico a medida de ${procedimiento.title.toLowerCase()}.`}
            />
            <Box
              component="a"
              href={`https://wa.me/59892566656?text=${encodeURIComponent(
                `Hola! Quiero hacer una consulta por ${procedimiento.title}.`
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              sx={{
                height: { xs: 40, md: 46 },
                display: "inline-flex",
                alignItems: "center",
                gap: "6px",
                px: { xs: "14px", md: "20px" },
                borderRadius: "100px",
                backgroundColor: "rgba(0,0,0,0.045)",
                fontFamily: "Poppins, sans-serif",
                fontSize: { xs: "13.5px", md: "15px" },
                fontWeight: 400,
                color: "rgba(0,0,0,0.55)",
                letterSpacing: "-0.01em",
                whiteSpace: "nowrap",
                textDecoration: "none",
                WebkitTapHighlightColor: "transparent",
                transition: "background-color .25s cubic-bezier(.22,1,.36,1), transform .25s cubic-bezier(.22,1,.36,1)",
                "&:hover": { backgroundColor: "rgba(0,0,0,0.075)" },
                "&:active": { transform: "scale(0.975)" },
                "&:focus-visible": { outline: "2px solid #0081C7", outlineOffset: "3px" },
              }}
            >
              <Box component="svg" viewBox="0 0 24 24" sx={{ width: 18, height: 18, flexShrink: 0 }} fill="rgba(0,0,0,0.5)" aria-hidden>
                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
              </Box>
              Consultar
            </Box>
          </Box>

          {procedimiento.candidatos && (
            <Box>
              <Typography variant="h3" sx={{
                fontFamily: "Poppins", fontSize: { xs: "16px", md: "18px" }, fontWeight: 600, mb: 1.5, textAlign: "left",
              }}>
                ¿Para quién es?
              </Typography>
              <Typography sx={{
                fontFamily: "Poppins", fontSize: { xs: "15px", md: "16px" }, lineHeight: 1.8, color: "rgba(0,0,0,0.7)", textAlign: "left",
              }}>
                {procedimiento.candidatos}
              </Typography>
            </Box>
          )}

          {/* Recovery — en Cirugía Mamaria (id "01") va bajo la imagen en desktop */}
          <Box sx={{ display: { xs: "block", md: id === "01" ? "none" : "block" } }}>
          <Box sx={{
            backgroundColor: "#F0F0F1",
            border: "1px solid rgba(0,0,0,0.04)",
            p: 4,
            borderRadius: "16px",
          }}>
            <Typography variant="h3" sx={{
              fontFamily: "Poppins", fontSize: { xs: "20px", md: "22px" }, fontWeight: 500, mb: 2, textAlign: "left",
            }}>
              Recuperación
            </Typography>
            <Typography sx={{
              fontFamily: "Poppins", fontSize: { xs: "14px", md: "15px" }, lineHeight: 1.7, color: "rgba(0,0,0,0.7)", textAlign: "left",
            }}>
              {procedimiento.recuperacion}
            </Typography>
            {procedimiento.protocolo && (
              <Box sx={{ mt: 2.5, pt: 2.5, borderTop: "1px solid rgba(0,0,0,0.08)" }}>
                <Typography sx={{
                  fontFamily: "Poppins", fontSize: { xs: "14px", md: "15px" }, fontWeight: 600,
                  color: "#111", textAlign: "left",
                }}>
                  {procedimiento.protocolo.label}
                </Typography>
                <Typography sx={{
                  fontFamily: "Poppins", fontSize: { xs: "11px", md: "12px" }, fontWeight: 600,
                  color: "#0081C7", letterSpacing: "0.04em", textAlign: "left", mt: 0.5,
                }}>
                  {procedimiento.protocolo.hashtag}
                </Typography>
              </Box>
            )}
          </Box>
          </Box>

          {procedimiento.riesgos && (
            <Box>
              <Typography variant="h3" sx={{
                fontFamily: "Poppins", fontSize: { xs: "16px", md: "18px" }, fontWeight: 600, mb: 1.5, textAlign: "left",
              }}>
                Riesgos y cuidados
              </Typography>
              <Typography sx={{
                fontFamily: "Poppins", fontSize: { xs: "15px", md: "16px" }, lineHeight: 1.8, color: "rgba(0,0,0,0.7)", textAlign: "left",
              }}>
                {procedimiento.riesgos}
              </Typography>
            </Box>
          )}

          {!procedimiento.relacionadosTitulo && relacionadosBlock}

          {procedimiento.secondaryImageSrc && (
            <Box ref={secondaryImageWrapRef} sx={{
              width: "100%",
              borderRadius: "16px",
              overflow: "hidden",
              height: secondaryImageHeight ? `${secondaryImageHeight}px` : { xs: "260px", md: "360px" },
            }}>
              <Box
                component="img"
                src={procedimiento.secondaryImageSrc}
                alt={`${procedimiento.title} detalle`}
                loading="lazy"
                decoding="async"
                sx={{
                  width: "100%",
                  height: "100%",
                  objectFit: "cover",
                  display: "block"
                }}
              />
            </Box>
          )}

        </Box>
      </Box>

      {/* ─── CRISALIX SECTION (Breast Surgery Only) ─── */}
      {usaCrisalix && (
        <Box sx={{
          backgroundColor: "#FAFFFF",
          py: { xs: 8, md: 15 },
          px: { xs: "20px", md: "70px" },
          borderTop: "1px solid rgba(0,0,0,0.05)"
        }}>
          <Box sx={{
            display: "grid",
            gridTemplateColumns: { xs: "1fr", md: "repeat(12, 1fr)" },
            gap: { xs: 4, md: 6 },
            alignItems: "center"
          }}>
            {/* SaaS-style Crisalix preview card */}
            <Box sx={{
              gridColumn: { xs: "1 / -1", md: "2 / 6" },
              // gris apenas frío: al lado del blanco azulado de la página, el gris neutro se leía crema
              backgroundColor: "#EDF0F3",
              borderRadius: { xs: "22px", md: "20px" },
              padding: { xs: "5px", md: "5px" },
              position: "relative",
              border: "1px solid rgba(0,0,0,0.04)",
              boxShadow: "0 16px 42px rgba(0,0,0,0.05), inset 0 0 0 1px rgba(255,255,255,0.55)",
            }}>
              <Box sx={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                {/* Left: Text Info */}
                <Box sx={{
                  backgroundColor: "#FFFFFF",
                  borderRadius: { xs: "18px", md: "16px" },
                  px: { xs: "18px", md: "18px" },
                  py: { xs: "14px", md: "14px" },
                  border: "1px solid rgba(0,0,0,0.05)",
                  boxShadow: "0 8px 24px rgba(0,0,0,0.035)",
                }}>
                  <Box sx={{ mb: 0 }}>
                    <Typography sx={{
                      fontFamily: "Poppins", fontSize: { xs: "11px", md: "10px" }, textTransform: "uppercase",
                      color: "#0081C7", fontWeight: 600, letterSpacing: "0.1em", mb: 1, textAlign: "left"
                    }}>
                      Previsualización 3D
                    </Typography>
                    <Typography sx={{
                      fontFamily: "Poppins", fontSize: { xs: "20px", md: "21px" }, fontWeight: 500, color: "#111", lineHeight: 1.1, textAlign: "left", whiteSpace: "nowrap"
                    }}>
                      Tecnología Crisalix®
                    </Typography>
                  </Box>

                  <Box sx={{ display: "none", flexDirection: "column", gap: 2 }}>
                    {[
                      { t: "Simulación Realista", d: "Motor de renderizado 3D basado en tu anatomía real." },
                      { t: "Alineación de Expectativas", d: "Elegí el volumen y forma con total seguridad." },
                      { t: "Precisión Quirúrgica", d: "Mejor planificación para mejores resultados." }
                    ].map((item, i) => (
                      <Box key={i} sx={{ display: "flex", gap: 2, alignItems: "flex-start" }}>
                        <Box sx={{
                          width: "6px", height: "6px", borderRadius: "50%",
                          backgroundColor: "#0081C7", mt: "7px", flexShrink: 0
                        }} />
                        <Box>
                          <Typography sx={{ fontFamily: "Poppins", fontSize: "15px", fontWeight: 600, color: "#111", textAlign: "left" }}>
                            {item.t}
                          </Typography>
                          <Typography sx={{ fontFamily: "Poppins", fontSize: "14px", color: "rgba(0,0,0,0.5)", textAlign: "left", lineHeight: 1.5 }}>
                            {item.d}
                          </Typography>
                        </Box>
                      </Box>
                    ))}
                  </Box>
                </Box>

                {/* Right: Before/After Slider */}
                <Box sx={{
                  width: "100%",
                  maxWidth: "none",
                  mx: 0,
                  flexShrink: 0,
                  backgroundColor: "transparent",
                  borderRadius: { xs: "18px", md: "16px" },
                  p: 0,
                  overflow: "hidden",
                  boxShadow: "0 8px 24px rgba(0,0,0,0.035)",
                }}>
                  <BeforeAfterSlider
                    beforeSrc="/videos/antes.mp4"
                    afterSrc="/videos/despues.mp4"
                    beforeAlt="Simulación Crisalix: torso antes del aumento mamario"
                    afterAlt="Simulación Crisalix: torso después del aumento mamario"
                    aspectRatio="1 / 1"
                    fit="cover"
                  />
                </Box>
                <Box sx={{
                  backgroundColor: "#FFFFFF",
                  borderRadius: { xs: "16px", md: "14px" },
                  px: { xs: "14px", md: "14px" },
                  py: { xs: "10px", md: "10px" },
                  border: "1px solid rgba(0,0,0,0.05)",
                  display: "grid",
                  gridTemplateColumns: "repeat(4, 1fr)",
                  gap: 1,
                }}>
                  {["Original", "Simulado", "Volumen", "Perfil"].map((label) => (
                    <Typography key={label} sx={{
                      fontFamily: "Poppins",
                      fontSize: { xs: "10px", md: "10px" },
                      color: "rgba(0,0,0,0.58)",
                      textAlign: "center",
                      whiteSpace: "nowrap",
                    }}>
                      {label}
                    </Typography>
                  ))}
                </Box>
              </Box>
            </Box>

            {/* Content Left */}
            <Box sx={{ gridColumn: { xs: "1 / -1", md: "7 / 12" } }}>
              <Typography variant="h2" sx={{
                fontFamily: "Poppins",
                fontSize: { xs: "32px", md: "48px" },
                fontWeight: 500,
                lineHeight: 1.1,
                color: "#111",
                letterSpacing: "-0.02em",
                textAlign: "left",
                mb: 4
              }}>
                Mirá tus resultados<br /><span style={{ color: '#0081C7' }}>antes de la cirugía.</span>
              </Typography>
              <Typography sx={{
                fontFamily: "Poppins", fontSize: "18px", lineHeight: 1.6, color: "rgba(0,0,0,0.6)", textAlign: "left",
              }}>
                Contamos con la tecnología líder a nivel mundial en simulación estética. Mediante Crisalix®, transformamos la consulta en una experiencia interactiva donde podés visualizar diferentes opciones de volumen y perfil, asegurando que el plan quirúrgico sea exactamente lo que deseás.
              </Typography>
            </Box>
          </Box>
        </Box>
      )}

      {/* ─── TECNOLOGÍAS (no invasivos): un bloque por equipo, mismo patrón que la página de procedimientos ─── */}
      {procedimiento.comparativa && (
        <Box component="section" aria-label="Tecnologías" sx={{ px: { xs: "20px", md: "70px" }, pb: { xs: 10, md: 16 } }}>
          <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", md: "repeat(12, minmax(0, 1fr))" }, columnGap: "20px", rowGap: "16px", alignItems: "end", mb: { xs: "28px", md: "40px" }, textAlign: "left" }}>
            <Typography component="h2" sx={{ gridColumn: { md: "1 / 7" }, m: 0, fontFamily: "Poppins, sans-serif", fontWeight: 500, fontSize: { xs: "clamp(29px, 8.2vw, 36px)", md: "clamp(36px, 3.9vw, 72px)" }, lineHeight: { xs: 1.06, md: 1.02 }, letterSpacing: "-0.04em" }}>
              Tres tecnologías, un plan a medida
            </Typography>
            <Typography sx={{ gridColumn: { md: "9 / 13" }, m: 0, fontFamily: "Poppins, sans-serif", fontWeight: 500, fontSize: { xs: "17px", md: "18px", lg: "20px" }, lineHeight: 1.4, letterSpacing: "-0.01em", color: "#5d5e68", textWrap: "pretty" }}>
              El protocolo se adapta a cada paciente combinando las tecnologías según su necesidad.
            </Typography>
          </Box>
          <Box sx={{ display: "flex", flexDirection: "column", gap: "20px" }}>
            {Object.values(procedimiento.comparativa).map((c, i) => (
              <Box key={c.name || i} sx={{
                display: "grid", gridTemplateColumns: { xs: "1fr", md: "repeat(12, minmax(0, 1fr))" }, columnGap: "20px", rowGap: "20px",
                alignItems: "center", p: "12px", borderRadius: "12px", bgcolor: "#E8E9EC", textAlign: "left",
              }}>
                {/* equipo sobre fondo claro con luz suave */}
                <Box sx={{
                  gridColumn: { md: i % 2 ? "7 / 13" : "1 / 7" }, gridRow: { md: 1 },
                  aspectRatio: { xs: "16 / 11", md: "16 / 10" }, borderRadius: "8px", overflow: "hidden",
                  background: "radial-gradient(120% 90% at 50% 30%, #ffffff 0%, #f2f3f5 55%, #e3e5e9 100%)",
                  display: "grid", placeItems: "center",
                }}>
                  <Box component="img" src={c.image} alt={c.name} loading="lazy" decoding="async"
                    sx={{ maxWidth: "62%", maxHeight: "82%", objectFit: "contain", mixBlendMode: "multiply" }} />
                </Box>
                <Box sx={{ gridColumn: { md: i % 2 ? "2 / 6" : "8 / 12" }, gridRow: { md: 1 }, px: { xs: "8px", md: 0 }, pb: { xs: "12px", md: 0 } }}>
                  <Box sx={{ display: "flex", gap: "10px", fontFamily: "Poppins, sans-serif", fontSize: { xs: "14px", md: "15px" }, fontWeight: 600, letterSpacing: "0.02em", textTransform: "uppercase" }}>
                    <span style={{ color: "rgba(11,11,15,0.4)" }}>/0{i + 1}</span><span>{c.kind}</span>
                  </Box>
                  <Typography component="h3" sx={{ m: "14px 0 6px", fontFamily: "Poppins, sans-serif", fontWeight: 500, fontSize: { xs: "30px", md: "clamp(32px, 2.8vw, 46px)" }, lineHeight: 1.04, letterSpacing: "-0.04em", color: "#0b0b0f" }}>
                    {c.name}
                  </Typography>
                  <Typography sx={{ m: "0 0 14px", fontFamily: "Poppins, sans-serif", fontWeight: 600, fontSize: { xs: "17px", md: "18px" }, lineHeight: 1.3, color: "#0b0b0f" }}>
                    {c.goal}
                  </Typography>
                  <Typography sx={{ m: "0 0 18px", fontFamily: "Poppins, sans-serif", fontWeight: 500, fontSize: { xs: "16px", md: "16px" }, lineHeight: 1.5, color: "#5d5e68", maxWidth: "46ch", textWrap: "pretty" }}>
                    {c.description}
                  </Typography>
                  {/* solo 3 puntos clave: lo demás se conversa en la consulta */}
                  <Box sx={{ display: "flex", flexWrap: "wrap", gap: "6px", mb: "18px" }}>
                    {c.items.slice(0, 3).map((it) => (
                      <Box key={it} component="span" sx={{ display: "inline-flex", alignItems: "center", minHeight: "28px", py: "4px", px: "12px", borderRadius: "3px", bgcolor: "#F5F6F8", lineHeight: 1.3, fontFamily: "Poppins, sans-serif", fontSize: "14px", fontWeight: 500, color: "#0b0b0f" }}>{it}</Box>
                    ))}
                  </Box>
                  <Box sx={{ display: "flex", gap: "8px", alignItems: "baseline", fontFamily: "Poppins, sans-serif", fontSize: "14px" }}>
                    <Box component="span" sx={{ fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.02em", color: "rgba(11,11,15,0.45)" }}>Recuperación</Box>
                    <Box component="span" sx={{ fontWeight: 500, color: "#0b0b0f" }}>{c.recovery}</Box>
                  </Box>
                </Box>
              </Box>
            ))}
          </Box>
        </Box>
      )}

      {/* ─── PHILOSOPHY SECTION ─── */}
      <Box component="section" id="filosofia" sx={{
        position: "relative", isolation: "isolate", bgcolor: "#030a19", color: "#f5f7fb",
        px: { xs: "20px", md: "70px" }, py: { xs: 7, md: 12 },
      }}>
        <Box aria-hidden="true" sx={{ position: "absolute", inset: 0, zIndex: -1 }}>
          <GrainFlowBackground muted level={0.18} timeOffset={36} />
        </Box>
        {/* alineado a la grilla de 12: etiqueta y título desde la columna 1, texto desde la 8; todo a la izquierda */}
        <Typography sx={{ fontFamily: "Poppins, sans-serif", fontSize: { xs: "16px", md: "20px" }, fontWeight: 600, lineHeight: 1.2, letterSpacing: "0.01em", textTransform: "uppercase", textAlign: "left", mb: { xs: "20px", md: "28px" } }}>
          Nuestra filosofía
        </Typography>
        <Box sx={{
          display: "grid", gridTemplateColumns: { xs: "1fr", md: "repeat(12, minmax(0, 1fr))" },
          columnGap: "20px", rowGap: "24px", alignItems: "end",
          pt: { xs: "24px", md: "32px" }, borderTop: "1px solid rgba(255,255,255,.26)", textAlign: "left",
        }}>
          <Typography component="h2" sx={{ gridColumn: { md: "1 / 7" }, fontFamily: "Poppins, sans-serif", fontWeight: 500, fontSize: { xs: "calc((100vw - 40px) / 12.2)", md: "clamp(36px, 3.9vw, 72px)" }, lineHeight: { xs: 1.08, md: 1.02 }, letterSpacing: "-0.04em", textAlign: "left", m: 0 }}>
            {/* teléfono: una frase por línea, a todo el ancho */}
            <Box component="span" sx={{ display: { xs: "block", md: "inline" }, whiteSpace: { xs: "nowrap", md: "normal" } }}>Construyendo confianza, </Box>
            <Box component="span" sx={{ display: { xs: "block", md: "inline" }, whiteSpace: { xs: "nowrap", md: "normal" } }}>inspirando seguridad, </Box>
            <Box component="span" sx={{ display: { xs: "block", md: "inline" }, whiteSpace: { xs: "nowrap", md: "normal" } }}>entregando excelencia.</Box>
          </Typography>
          <Typography sx={{ gridColumn: { md: "8 / 13" }, fontFamily: "Poppins, sans-serif", fontWeight: 500, fontSize: { xs: "17px", md: "18px", lg: "20px" }, lineHeight: 1.4, letterSpacing: "-0.01em", color: "rgba(245,247,251,0.72)", textAlign: "left", textWrap: "pretty", m: 0 }}>
            {procedimiento.filosofia || "Te acompañamos desde la primera consulta para que puedas conversar sobre tus expectativas y decidir con información clara."}
          </Typography>
        </Box>
      </Box>

      {/* ─── BENEFITS GRID (Approach-style) ─────────────────────── */}
      <Box sx={{ backgroundColor: "#FAFFFF", px: { xs: "20px", md: "70px" }, py: { xs: 8, md: 12 } }}>
        <Box sx={{
          maxWidth: { md: "1100px" },
          mx: { md: "auto" },
        }}>
          {/* Section label */}
          <Box sx={{ display: "flex", alignItems: "baseline", gap: { xs: "10px", md: "16px" }, mb: { xs: 3, md: 4 } }}>
            <Typography component="span" sx={{
              fontFamily: "Poppins, sans-serif", fontSize: { xs: "14px", md: "18px" }, fontWeight: 500,
              color: "rgba(0, 0, 0, 0.37)", lineHeight: 1,
            }}>
              (03)
            </Typography>
            <Typography component="span" sx={{
              fontFamily: "Poppins, sans-serif", fontSize: { xs: "14px", md: "18px" }, fontWeight: 500,
              color: "black", textTransform: "uppercase", letterSpacing: "-0.03em", lineHeight: 1,
            }}>
              NUESTRO ENFOQUE
            </Typography>
          </Box>

          {/* Outer container */}
          <Box sx={{
            backgroundColor: "#EEEEEE",
            borderRadius: { xs: "16px", md: "24px" },
            p: { xs: "8px", md: "10px" },
            maxWidth: { md: "1100px" },
            mx: { md: "auto" },
          }}>
            {/* Cards grid: 3 top + 2 bottom on desktop */}
            <Box className="benefits-grid" sx={{
              display: "grid",
              gridTemplateColumns: { xs: "1fr", md: "repeat(6, 1fr)" },
              gap: { xs: "8px", md: "10px" },
            }}>
              {benefitsData.map((benefit, idx) => (
                <Box key={idx} className="benefit-card" sx={{
                  gridColumn: { xs: "auto", md: idx < 3 ? "span 2" : "span 3" },
                  backgroundColor: "#E2E2E2",
                  borderRadius: { xs: "12px", md: "16px" },
                  px: { xs: "16px", md: "24px" },
                  py: { xs: "18px", md: "24px" },
                  transition: "background-color 0.25s ease",
                  cursor: "default",
                  "&:hover": {
                    backgroundColor: "#D6D6D6",
                  },
                }}>
                  {/* Icon */}
                  <Box sx={{ mb: 2 }}>
                    {idx === 0 && <Sparkles size={22} strokeWidth={1.8} color="#111" />}
                    {idx === 1 && <ShieldCheck size={22} strokeWidth={1.8} color="#111" />}
                    {idx === 2 && <HeartPulse size={22} strokeWidth={1.8} color="#111" />}
                    {idx === 3 && <Users size={22} strokeWidth={1.8} color="#111" />}
                    {idx === 4 && <Cpu size={22} strokeWidth={1.8} color="#111" />}
                  </Box>

                  <Typography sx={{
                    fontFamily: "Poppins, sans-serif",
                    fontSize: { xs: "15px", md: "16px" },
                    fontWeight: 600,
                    color: "#111",
                    mb: 1,
                    lineHeight: 1.2,
                    textAlign: "left",
                  }}>
                    {benefit.title}
                  </Typography>

                  <Typography sx={{
                    fontFamily: "Poppins, sans-serif",
                    fontSize: { xs: "13px", md: "13px" },
                    color: "rgba(0,0,0,0.5)",
                    lineHeight: 1.55,
                    textAlign: "left",
                  }}>
                    {benefit.description}
                  </Typography>
                </Box>
              ))}
            </Box>
          </Box>
        </Box>
      </Box>

      {/* ─── PROCESS STEPS ─────────────────────── */}
      {/* El paso "Planificación 3D" (Crisalix) solo aplica a aumento mamario */}
      <ProcessSteps procedureId={usaCrisalix ? "01" : parentId === "01" ? id : parentId} />

      {/* ─── FAQ propio de cada cirugía (mismo componente que la home) ─── */}
      {procedimiento.faq?.length > 0 && (
        <Faq
          items={procedimiento.faq.map((f, i) => ({ id: i + 1, ...f }))}
          number={null}
          title="Preguntas frecuentes"
          subtitle={`sobre ${procedimiento.title.toLowerCase()}`}
          compact
          askAI={{ title: procedimiento.title, path: procedimientoPath(id) }}
        />
      )}

      {/* Sin FAQ cargado: el bloque de IA va solo, con el mismo margen que el FAQ compacto */}
      {!(procedimiento.faq?.length > 0) && (
        <Box sx={{ px: { xs: "20px", md: "70px" }, pb: { xs: "40px", md: "64px" }, bgcolor: "#FAFFFF" }}>
          <AskAI procedimiento={{ title: procedimiento.title, path: procedimientoPath(id) }} />
        </Box>
      )}

      <Box sx={{ position: "relative", isolation: "isolate", bgcolor: "#030a19" }}>
        <Box aria-hidden="true" sx={{ position: "absolute", inset: 0, zIndex: -1 }}>
          <GrainFlowBackground muted level={0.22} timeOffset={77} />
        </Box>
        <div className="tl tl-home-foot" style={{ background: "transparent" }}>
          <TechFooter onShader />
        </div>
      </Box>
    </Box>
  )
}
