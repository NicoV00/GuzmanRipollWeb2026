import React from "react"
import { useState, useEffect, useRef, useCallback } from "react"
import "./GlassButton.css"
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
  const navRootRef = useRef(null)
  // mayúscula solo sobre fondo oscuro (hero, secciones con shader); en fondo claro va en minúscula
  const [navOnDark, setNavOnDark] = useState(true)
  useEffect(() => {
    const check = () => {
      const stack = document.elementsFromPoint(window.innerWidth / 2, 44)
      const nav = navRootRef.current
      let dark = false
      for (const el of stack) {
        if (nav && nav.contains(el)) continue
        if (el.tagName === 'CANVAS') { dark = true; break }
        let node = el, found = false
        while (node && node !== document.documentElement) {
          if (node.tagName === 'CANVAS') { dark = true; found = true; break }
          const bg = getComputedStyle(node).backgroundColor
          const m = bg.match(/[\d.]+/g)
          if (m && (m.length < 4 || parseFloat(m[3]) > 0.5)) {
            dark = (m[0] * 299 + m[1] * 587 + m[2] * 114) / 1000 < 128
            found = true
            break
          }
          node = node.parentElement
        }
        if (found) break
      }
      setNavOnDark(dark)
    }
    check()
    window.addEventListener('scroll', check, { passive: true })
    window.addEventListener('resize', check)
    const id = setInterval(check, 800) // cambios de ruta / contenido que carga después
    return () => { window.removeEventListener('scroll', check); window.removeEventListener('resize', check); clearInterval(id) }
  }, [])
  // prueba: solo mayúscula inicial (volver a 'uppercase' para el original)
  const navCase = 'none'
  /* Variante de prueba ?nav=chips (se recuerda en la pestaña; ?nav=classic vuelve): links como fichas de
     vidrio (gris sobre oscuro, esmerilado blanco sobre claro) y la activa en ficha sólida */
  const [navChips] = useState(() => {
    if (typeof window === 'undefined') return false
    const q = new URLSearchParams(window.location.search).get('nav')
    try {
      if (q === 'chips') sessionStorage.setItem('gr-nav', 'chips')
      if (q === 'classic') sessionStorage.removeItem('gr-nav')
      return sessionStorage.getItem('gr-nav') === 'chips'
    } catch { return q === 'chips' }
  })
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
  // logo grande solo en el hero de la home; en el resto de las vistas tiene un único tamaño
  const isHomeRoute = location.pathname === "/" || location.pathname === "/inicio"
  const isLogoLarge = isHomeRoute && isInHero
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
    { name: "Mia Femtech®", path: procedimientoPath("01f") },
    { name: "Lipoescultura VASER", path: procedimientoPath("02") },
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
    // sticky con alto 0 (no ocupa lugar): arranca debajo de la barra de anuncio y sube con el scroll
    position: 'sticky',
    top: 0,
    height: 0,
    zIndex: 9999,
    width: '100%',
    backgroundColor: 'transparent',
    // Over the hero the bar is plain solid white (difference turned it grey on the light bands of
    // the shader); below the hero it inverts against the page as before.
    // con fichas de vidrio no puede ir en "difference" (invertiría el vidrio): el color sale del fondo detectado
    mixBlendMode: (navChips || (isMenuOpen && isMobile) || isInHero) ? 'normal' : 'difference',
    color: navChips && !navOnDark ? '#0b0b0f' : 'white',
    transition: 'color 200ms ease-out'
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
      <header ref={navRootRef} className="site-nav" style={navbarStyle}>
        <Box component="nav" sx={{
          margin: '0 auto',
          display: 'grid',
          gridTemplateColumns: 'repeat(12, minmax(0, 1fr))',
          alignItems: 'center',
          gap: '20px',
          paddingLeft: { xs: '16px', md: 'var(--page-x)' },
          paddingRight: { xs: '16px', md: 'var(--page-x)' },
          paddingTop: { xs: '12px', sm: '24px', md: '28px', lg: '32px' },
          paddingBottom: '30px',
          fontFamily: "'Poppins', sans-serif",
          fontWeight: '500',
          fontSize: '20px',
          lineHeight: '1.2',
          letterSpacing: '0px',
          textTransform: navCase
        }}>
          {/* Logo */}
          <Box sx={{
            gridColumn: { xs: '1 / 7', lg: '1 / 3' },
            display: { xs: (location.pathname === '/' || location.pathname === '/inicio') ? 'none' : 'flex', sm: 'flex' },
            alignItems: 'center',
            alignSelf: { lg: 'start' }
          }}>
            <Link to="/" style={{
              display: 'flex',
              alignItems: 'center',
              textDecoration: 'none'
            }}>
              <img
                src="/images/GR_9_Isologo_Blanco.png"
                alt="Guzmán Ripoll Logo"
                style={{
                  height: 'auto',
                  width: 'auto',
                  maxHeight: isMobile ? '40px' : '43px',
                  // chico: centrado con los links (línea de 21.6px → (43 - 21.6) / 2); grande: 68px
                  transformOrigin: 'top left',
                  transform: isMobile ? undefined : (isLogoLarge ? 'translateY(-5px) scale(1.58)' : 'translateY(-10.7px) scale(1)'),
                  opacity: (isMenuOpen && isMobile) ? 0 : 1,
                  filter: navChips && !navOnDark ? 'invert(1)' : undefined,
                  transition: `opacity 0.2s ease, filter 0.2s ease${isHomeRoute ? ', transform 0.2s ease-out' : ''}`
                }}
              />
            </Link>
          </Box>

          {/* Navegación Principal */}
          <Box sx={{
            gridColumn: '7 / 12',
            gridRow: 1,
            alignSelf: 'start',
            display: { xs: 'none', lg: 'flex' },
            gap: '0px',
            alignItems: 'center',
            position: 'relative',
            justifyContent: 'flex-start'
          }}>
            <div ref={navRef} style={{
              position: 'relative',
              display: 'flex',
              gap: navChips ? '6px' : '24px',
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
                      className={navChips && !isActive ? (navOnDark ? 'glass-btn' : 'glass-soft') : undefined}
                      style={navChips ? {
                        display: 'inline-flex',
                        alignItems: 'center',
                        height: '34px',
                        padding: '0 12px',
                        borderRadius: '6px',
                        textDecoration: 'none',
                        fontFamily: "'Poppins', sans-serif",
                        fontWeight: '500',
                        fontSize: '15px',
                        lineHeight: 1,
                        letterSpacing: '-0.01em',
                        textTransform: navCase,
                        color: isActive ? (navOnDark ? '#0b0b0f' : '#fff') : (navOnDark ? '#fff' : '#0b0b0f'),
                        background: isActive ? (navOnDark ? '#fff' : '#0b0b0f') : undefined,
                        boxShadow: isActive ? '0 1px 2px rgba(0,0,0,0.2), 0 8px 20px -12px rgba(0,0,0,0.4)' : undefined,
                        transition: 'background-color 200ms ease-out, color 200ms ease-out, transform 160ms ease-out',
                      } : {
                        color: 'inherit',
                        textDecoration: 'none',
                        position: 'relative',
                        fontFamily: "'Poppins', sans-serif",
                        fontWeight: '500',
                        fontSize: '18px',
                        lineHeight: '1.2',
                        letterSpacing: '0px',
                        textTransform: navCase,
                        transition: 'opacity 0.3s ease',
                        padding: '0',
                        opacity: opacity
                      }}
                      onMouseEnter={(e) => {
                        if (!navChips) e.target.style.opacity = '1';
                      }}
                      onMouseLeave={(e) => {
                        if (!navChips) e.target.style.opacity = opacity;
                      }}
                    >
                      {link.name}
                    </Link>

                  </React.Fragment>
                );
              })}
            </div>
          </Box>

          {/* Hora y Ubicación */}
          <Box sx={{
            gridColumn: '3 / 6',
            gridRow: 1,
            alignSelf: 'start',
            display: { xs: 'none', lg: 'flex' },
            justifyContent: 'flex-start',
            flexDirection: 'row',
            whiteSpace: 'nowrap',
            alignItems: 'flex-start',
            gap: '12px',
            paddingRight: '0px',
            fontFamily: "'Poppins', sans-serif",
            fontSize: '18px',
            fontWeight: '500',
          }}>
            <Box component="span" sx={{ color: navChips && !navOnDark ? 'rgba(11, 11, 15, 0.5)' : (isInHero ? '#fff' : 'rgba(255, 255, 255, 0.6)') }}>
              {timeParts.hour}
              <Box component="span" sx={{ animation: 'blinkColon 1s infinite', display: 'inline-block', margin: '0 2px' }}>:</Box>
              {timeParts.minute}
            </Box>
            <Box component="span" sx={{ color: navChips && !navOnDark ? '#0b0b0f' : 'white' }}>
              Punta del Este, UY
            </Box>
          </Box>

          {/* Contacto */}
          <Box sx={{
            gridColumn: '12 / 13',
            gridRow: 1,
            alignSelf: 'start',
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
                textTransform: navCase,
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
                padding: '0px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: isMenuOpen ? 'black' : 'inherit',
                fontFamily: "'Poppins', sans-serif",
                // mayúscula y mismo tamaño/peso que los rótulos del hero móvil (18px, 600)
                fontWeight: '600',
                fontSize: '18px',
                letterSpacing: '0px',
                textTransform: 'uppercase',
                position: 'relative',
                overflow: 'hidden',
                minWidth: 'auto',
                height: '44px'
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
