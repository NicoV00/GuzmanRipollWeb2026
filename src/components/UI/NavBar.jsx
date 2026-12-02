import React from "react"
import { useState, useEffect, useRef, useCallback } from "react"
import { useLocation, Link } from "react-router-dom"
import { useLenis } from "lenis/dist/lenis-react"
import { Box, useMediaQuery } from "@mui/material"
import MobileMorphMenu from "./MobileMorphMenu"
import { procedimientoPath } from "../../data/procedimientos";

export default function NavBar() {
  const [timeParts, setTimeParts] = useState({ hour: "00", minute: "00", second: "00", period: "PDE" })
  const [isDarkBackground, setIsDarkBackground] = useState(false)
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [isMenuEffectiveOpen, setIsMenuEffectiveOpen] = useState(false)
  const [isInHero, setIsInHero] = useState(false)
  const menuBtnRef = useRef(null)
  const [menuOrigin, setMenuOrigin] = useState(null)
  const location = useLocation()
  const isMobile = useMediaQuery('(max-width:1199.95px)')

  const getActivePage = () => {
    if (location.pathname === "/" || location.pathname === "/inicio") return "Inicio"
    if (location.pathname === "/clinica") return "Clínica"
    if (location.pathname === "/procedimientos" || location.pathname.startsWith("/procedimientos/")) return "Procedimientos"
    if (location.pathname === "/resultados") return "Resultados"
    // if (location.pathname === "/research") return "Research" // Research oculto temporalmente
    if (location.pathname === "/contacto") return "Contacto"
    return "Inicio"
  }

  const active = getActivePage()
  const navRef = useRef(null)
  const [underline, setUnderline] = useState({ width: 0, left: 0 })

  const menuLinks = [
    { name: "Clínica", path: "/clinica" },
    { name: "Procedimientos", path: "/procedimientos" },
    { name: "Resultados", path: "/resultados" },
    // { name: "Research", path: "/research" }, // Research oculto temporalmente
  ]

  const procedureSubLinks = [
    { name: "Cirugía Mamaria", path: procedimientoPath("01") },
    { name: "Lipoescultura VASER", path: procedimientoPath("02") },
    { name: "Abdominoplastia", path: procedimientoPath("04") },
    { name: "Tratamientos No Invasivos", path: procedimientoPath("06") },
  ]

  useEffect(() => {
    const timer = setInterval(() => {
      const now = new Date()
      const timeString = now.toLocaleTimeString("es-UY", {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: false,
        timeZone: "America/Montevideo",
      })
      const [hour, minute, second] = timeString.split(":")
      setTimeParts({ hour, minute, second, period: "PDE" })
    }, 1000)
    return () => clearInterval(timer)
  }, [])

  useEffect(() => {
    const detectBackground = () => {
      const tempElement = document.createElement('div')
      tempElement.style.position = 'fixed'
      tempElement.style.top = '20px'
      tempElement.style.left = '50%'
      tempElement.style.width = '1px'
      tempElement.style.height = '1px'
      tempElement.style.pointerEvents = 'none'
      tempElement.style.zIndex = '-1'

      document.body.appendChild(tempElement)

      const computedStyle = window.getComputedStyle(tempElement)
      const bgColor = computedStyle.backgroundColor

      const rgb = bgColor.match(/\d+/g)
      if (rgb && rgb.length >= 3) {
        const brightness = (parseInt(rgb[0]) * 299 + parseInt(rgb[1]) * 587 + parseInt(rgb[2]) * 114) / 1000
        setIsDarkBackground(brightness < 128)
      } else {
        setIsDarkBackground(window.scrollY > 200)
      }

      document.body.removeChild(tempElement)
    }

    const handleScroll = () => {
      detectBackground()
    }

    window.addEventListener('scroll', handleScroll)
    detectBackground()

    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  // Detect if we're in the hero section on the home page
  useEffect(() => {
    const isHomePage = location.pathname === "/" || location.pathname === "/inicio"
    if (!isHomePage) {
      setIsInHero(false)
      return
    }

    const checkHero = () => {
      setIsInHero(window.scrollY < window.innerHeight * 0.85)
    }

    checkHero()
    window.addEventListener('scroll', checkHero)
    return () => window.removeEventListener('scroll', checkHero)
  }, [location.pathname])

  useEffect(() => {
    if (!isMobile) {
      if (active === "Contacto") {
        const contactEl = document.querySelector('[data-link="Contacto"]')
        if (contactEl) {
          setUnderline({
            width: contactEl.offsetWidth,
            left: contactEl.offsetLeft
          })
        }
      } else {
        const activeEl = navRef.current?.querySelector(`[data-link="${active}"]`)
        if (activeEl) {
          setUnderline({
            width: activeEl.offsetWidth,
            left: activeEl.offsetLeft
          })
        }
      }
    }
  }, [active, isMobile])

  const openMenu = () => {
    const r = menuBtnRef.current?.getBoundingClientRect()
    if (r) {
      setMenuOrigin({
        top: r.top - 5,
        right: window.innerWidth - r.right - 6,
        width: r.width + 12,
        height: r.height + 10,
      })
    }
    setIsMenuOpen(true)
  }

  const closeMenu = useCallback(() => setIsMenuOpen(false), [])

  const lenis = useLenis()
  const onNavClick = (e, href) => {
    if (href.startsWith("#")) {
      e.preventDefault()
      lenis?.scrollTo(href, { offset: -100, duration: 1.2 })
    }
    if (isMobile) {
      setIsMenuOpen(false)
    }
  }

  const navbarStyle = {
    position: 'fixed',
    top: 0,
    zIndex: 9999,
    width: '100%',
    backgroundColor: 'transparent',
    // Over the hero the bar is plain solid white (difference turned it grey on the light bands of
    // the shader); below the hero it inverts against the page as before.
    mixBlendMode: ((isMenuOpen && isMobile) || isInHero) ? 'normal' : 'difference',
    color: 'white'
  }

  useEffect(() => {
    if (isMenuOpen && isMobile) {
      document.body.style.overflow = 'hidden'
      lenis?.stop()
    } else {
      document.body.style.overflow = 'unset'
      lenis?.start()
    }

    return () => {
      document.body.style.overflow = 'unset'
      lenis?.start()
    }
  }, [isMenuOpen, isMobile, lenis])

  useEffect(() => {
    if (isMenuOpen) {
      setIsMenuEffectiveOpen(true)
    } else {
      const timer = setTimeout(() => {
        setIsMenuEffectiveOpen(false)
      }, 800)
      return () => clearTimeout(timer)
    }
  }, [isMenuOpen])

  return (
    <>
      <header style={navbarStyle}>
        <Box component="nav" sx={{
          margin: '0 auto',
          display: 'grid',
          gridTemplateColumns: 'repeat(12, 1fr)',
          alignItems: 'center',
          gap: '20px',
          paddingLeft: { xs: '20px', md: '70px' },
          paddingRight: { xs: '20px', md: '70px' },
          paddingTop: '30px',
          paddingBottom: '30px',
          fontFamily: "'Poppins', sans-serif",
          fontWeight: '500',
          fontSize: '20px',
          lineHeight: '1.2',
          letterSpacing: '0px',
          textTransform: 'none'
        }}>
          {/* Logo */}
          <Box sx={{
            gridColumn: { xs: '1 / 7', lg: '1 / 3' },
            display: 'flex',
            alignItems: 'center'
          }}>
            <Link to="/" style={{
              display: 'flex',
              alignItems: 'center',
              textDecoration: 'none'
            }}>
              <img
                src={
                  isMobile
                    ? (isMenuEffectiveOpen ? "/images/GR_9_Isologo.png" : ((isDarkBackground || isInHero) ? "/images/GR_9_Isologo_Blanco.png" : "/images/GR_9_Isologo.png"))
                    : ((isDarkBackground || isInHero) ? "/images/GR_6_Iso+Nombre_Blanco.png" : "/images/GR_6_Iso+Nombre.png")
                }
                alt="Guzmán Ripoll Logo"
                style={{
                  height: 'auto',
                  width: 'auto',
                  maxHeight: isMobile ? '40px' : '43px',
                  opacity: (isMenuOpen && isMobile) ? 0 : 1,
                  transition: 'opacity 0.2s ease'
                }}
              />
            </Link>
          </Box>

          {/* Navegación Principal */}
          <Box sx={{
            gridColumn: '3 / 9',
            display: { xs: 'none', lg: 'flex' },
            gap: '0px',
            alignItems: 'center',
            position: 'relative',
            justifyContent: 'flex-start'
          }}>
            <div ref={navRef} style={{
              position: 'relative',
              display: 'flex',
              alignItems: 'center'
            }}>
              {menuLinks.map((link, index) => {
                const isActive = active === link.name;
                const isHome = active === "Inicio";
                const opacity = isHome || isActive ? 1 : 0.5;

                return (
                  <React.Fragment key={link.name}>
                    <Link
                      to={link.path}
                      data-link={link.name}
                      onClick={(e) => onNavClick(e, link.path)}
                      style={{
                        color: 'inherit',
                        textDecoration: 'none',
                        position: 'relative',
                        fontFamily: "'Poppins', sans-serif",
                        fontWeight: '500',
                        fontSize: '18px',
                        lineHeight: '1.2',
                        letterSpacing: '0px',
                        textTransform: 'none',
                        transition: 'opacity 0.3s ease',
                        padding: '8px 0',
                        opacity: opacity
                      }}
                      onMouseEnter={(e) => {
                        e.target.style.opacity = '1';
                      }}
                      onMouseLeave={(e) => {
                        e.target.style.opacity = opacity;
                      }}
                    >
                      {link.name}
                    </Link>
                    {index < menuLinks.length - 1 && (
                      <span style={{ color: 'inherit', marginRight: '6px', marginLeft: '0px', opacity: isHome ? 1 : 0.5 }}>,</span>
                    )}
                  </React.Fragment>
                );
              })}
            </div>
          </Box>

          {/* Hora y Ubicación */}
          <Box sx={{
            gridColumn: '9 / 12',
            display: { xs: 'none', lg: 'flex' },
            justifyContent: 'flex-end',
            whiteSpace: 'nowrap',
            alignItems: 'center',
            gap: '12px',
            paddingRight: '0px',
            fontFamily: "'Poppins', sans-serif",
            fontSize: '18px',
            fontWeight: '500',
          }}>
            <Box component="span" sx={{ color: isInHero ? '#fff' : 'rgba(255, 255, 255, 0.6)' }}>
              {timeParts.hour}
              <Box component="span" sx={{ animation: 'blinkColon 1s infinite', display: 'inline-block', margin: '0 2px' }}>:</Box>
              {timeParts.minute}
            </Box>
            <Box component="span" sx={{ color: 'white' }}>
              Punta del Este, UY
            </Box>
          </Box>

          {/* Contacto */}
          <Box sx={{
            gridColumn: '12 / 13',
            display: { xs: 'none', lg: 'flex' },
            justifyContent: 'flex-end',
            alignItems: 'center'
          }}>
            <Link
              to="/contacto"
              data-link="Contacto"
              style={{
                color: 'inherit',
                textDecoration: 'none',
                fontFamily: "'Poppins', sans-serif",
                fontWeight: '500',
                fontSize: '18px',
                lineHeight: '1.2',
                letterSpacing: '0px',
                textTransform: 'none',
                transition: 'opacity 0.3s ease',
              }}
              onMouseEnter={(e) => {
                e.target.style.opacity = '0.7';
              }}
              onMouseLeave={(e) => {
                e.target.style.opacity = '1';
              }}
            >
              Contacto
            </Link>
          </Box>

          {/* Menu/Close Button - Mobile */}
          <Box sx={{
            gridColumn: '10 / 13',
            display: { xs: 'flex', lg: 'none' },
            justifyContent: 'flex-end',
            alignItems: 'center'
          }}>
            <button
              ref={menuBtnRef}
              onClick={() => (isMenuOpen ? setIsMenuOpen(false) : openMenu())}
              style={{
                opacity: isMenuOpen ? 0 : 1,
                pointerEvents: isMenuOpen ? 'none' : 'auto',
                // al abrir se apaga ya; al cerrar espera a que la tarjeta se disuelva encima
                transition: isMenuOpen ? 'opacity 0.1s ease-out' : 'opacity 0.2s ease-out 0.18s',
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                padding: '8px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: isMenuOpen ? 'black' : 'inherit',
                fontFamily: "'Poppins', sans-serif",
                fontWeight: '500',
                fontSize: '16px',
                letterSpacing: '0px',
                textTransform: 'none',
                position: 'relative',
                overflow: 'hidden',
                width: '60px',
                height: '30px'
              }}
              aria-label="Toggle menu"
            >
              Menú
            </button>
          </Box>
        </Box>
      </header>

      {/* Menú morph (móvil): nace del botón "Menú" y vuelve a él. Queda montado
          para que abrir/cerrar se pueda interrumpir y revertir sin saltos. */}
      {isMobile && menuOrigin && (
        <MobileMorphMenu
          open={isMenuOpen}
          origin={menuOrigin}
          links={[...menuLinks, { name: "Contacto", path: "/contacto" }]}
          subLinks={procedureSubLinks}
          onClose={closeMenu}
          onNavigate={closeMenu}
        />
      )}
    </>
  )
}
