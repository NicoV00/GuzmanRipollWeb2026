import React, { Fragment, useEffect, useRef } from "react"
import { Box, Typography } from "@mui/material"
import { gsap } from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"
import { T_DISPLAY, T_BODY } from "./typeScale";

gsap.registerPlugin(ScrollTrigger)

export const PurposeSection = ({ dark = false }) => {
    const containerRef = useRef(null)
    const labelRef = useRef(null)
    const descriptionRef = useRef(null)

    const headlineText = '"La belleza que buscamos no es solo estética, sino la que potencia tu bienestar, transformando tu confianza y tu equilibrio integral."'
    const words = headlineText.split(" ")
    // Cortes de línea en teléfono, a mano: renglones parejos y ninguna palabra sola
    const phoneBreakAfter = new Set([2, 6, 10, 13, 15, 18]) // …que | …solo | …que | bienestar, | …tu | …tu

    useEffect(() => {
        const ctx = gsap.context(() => {
            // Animate Headline Words
            const wordElements = gsap.utils.toArray(".headline-word")

            gsap.fromTo(wordElements,
                { y: "110%", opacity: 0 },
                {
                    y: "0%",
                    opacity: 1,
                    duration: 1,
                    ease: "power3.out", // Clean ease
                    stagger: 0.02, // Fast stagger for line-by-line feel
                    scrollTrigger: {
                        trigger: containerRef.current,
                        start: "top 80%",
                        toggleActions: "play none none none"
                    }
                }
            )

            // Animate Label and Description (Clean fade up)
            const otherElements = [labelRef.current, descriptionRef.current]
            gsap.fromTo(otherElements,
                { y: 50, opacity: 0 },
                {
                    y: 0,
                    opacity: 1,
                    duration: 1,
                    ease: "power3.out",
                    stagger: 0.2,
                    scrollTrigger: {
                        trigger: containerRef.current, // Use common trigger or their own
                        start: "top 80%",
                        toggleActions: "play none none none"
                    },
                    delay: 0.2 // Start slightly after headline
                }
            )

        }, containerRef)

        return () => ctx.revert()
    }, [])

    return (
        <Box
            ref={containerRef}
            sx={{
                gridColumn: "1 / -1",
                display: "grid",
                gridTemplateColumns: "repeat(12, 1fr)",
                gap: { xs: "20px", md: "20px" },
                mt: { xs: "60px", md: "100px" },
                mb: 0,
            }}>
            {/* Big Headline - Word by Word Reveal */}
            <Box sx={{
                gridColumn: { xs: "1 / 13", md: "1 / 12" },
                mb: { xs: "56px", md: "140px" }
            }}>
                <Typography sx={{
                    fontFamily: "Poppins, sans-serif",
                    ...T_DISPLAY,
                    // en el bloque oscuro de Clínica: misma medida que el titular del hero de la página
                    ...(dark && { fontSize: { xs: "min(calc((100vw - 40px) / 10.7), 42px)", sm: "40px", md: "clamp(36px, 3.9vw, 72px)" }, fontWeight: 500, lineHeight: 1.08, letterSpacing: "-0.04em" }),
                    pb: "0.14em",   // la "g" de la última línea no se corta (el contenedor recorta lo que sobresale)
                    color: dark ? "#F5F7FB" : "black",
                    textAlign: "left",
                    overflow: "hidden"
                }}>
                    {words.map((word, i) => (
                        <Fragment key={i}>
                        <Box component="span" sx={{ display: "inline-block", overflow: "hidden", verticalAlign: "bottom", mr: "0.25em", pb: "0.14em", mb: "-0.14em" }}>
                            <Box component="span" className="headline-word" sx={{ display: "inline-block", willChange: "transform" }}>
                                {word}
                            </Box>
                        </Box>
                        {phoneBreakAfter.has(i) && <Box component="br" sx={{ display: { xs: "inline", sm: "none" } }} />}
                        </Fragment>
                    ))}
                </Typography>
            </Box>

            {/* Row 2: Label (Left) + Description (Right) */}

            {/* 01 NUESTRO PROPÓSITO */}
            <Box
                ref={labelRef}
                sx={{
                    gridColumn: { xs: "1 / 13", md: "1 / 7" }, // Spans 6 cols in parent
                    mb: { xs: "20px", md: 0 },
                    display: { xs: "flex", md: "grid" },
                    gridTemplateColumns: { md: "repeat(6, 1fr)" }, // Nested grid of 6 cols
                    alignItems: "baseline",
                    gap: { xs: "10px", md: "20px" }, // Match component gap
                    width: "100%"
                }}>
                <Typography component="span" sx={{
                    fontFamily: "Poppins, sans-serif",
                    fontSize: { xs: "16px", md: "20px" },
                    fontWeight: 600,
                    color: dark ? "rgba(245,247,251,0.55)" : "rgba(0, 0, 0, 0.37)",
                    lineHeight: 1.2,
                    gridColumn: { md: "1 / 2" },
                    justifySelf: "start",
                    textAlign: "left"
                }}>
                    01
                </Typography>
                <Typography component="span" sx={{
                    fontFamily: "Poppins, sans-serif",
                    fontSize: { xs: "16px", md: "20px" },
                    fontWeight: 600,
                    color: dark ? "#F5F7FB" : "black",
                    textTransform: "uppercase",
                    letterSpacing: "0.01em",
                    lineHeight: 1.2,
                    gridColumn: { md: "4 / 7" }, // Starts at col 4
                    textAlign: "left",
                    justifySelf: "start"
                }}>
                    NUESTRO PROPÓSITO
                </Typography>
            </Box>

            {/* Description Paragraph */}
            <Box
                ref={descriptionRef}
                sx={{
                    gridColumn: { xs: "1 / 13", md: "8 / 13" }, // Right column (aligned with content)
                }}>
                <Typography sx={{
                    fontFamily: "Poppins, sans-serif",
                    ...T_BODY,
                    color: dark ? "rgba(245,247,251,0.82)" : "#26262b",
                    fontWeight: 500,
                    textAlign: "left",
                }}>
                    Somos la marca de cirugía estética mamaria que promueve la rehumanización de la medicina
                    estética a través de la integración de la inteligencia artificial e innovaciones tecnológicas en sus procesos,
                    volviéndolos más sustentables y eficientes, para ganar tiempo de calidad y fortalecer el vínculo con el paciente,
                    ahí donde lo humano es irremplazable.
                </Typography>
            </Box>      </Box>
    )
}
