"use client"

import React, { useRef, useState } from "react"

interface CarouselItemProps {
  item: { title: string; subtitle: string; antes?: string; despues?: string }
  index: number
  itemWidth: number
  isMobile?: boolean
}

const ITEM_HEIGHT = 460
const ITEM_HEIGHT_MOBILE = 460

const labelStyle: React.CSSProperties = {
  position: "absolute",
  bottom: "8px",
  left: "8px",
  padding: "3px 8px",
  borderRadius: "2px",
  backgroundColor: "rgba(11, 11, 12, 0.6)",
  color: "#fff",
  fontSize: "10px",
  fontWeight: 500,
  letterSpacing: "0.08em",
  textTransform: "uppercase",
  fontFamily: "Poppins, sans-serif",
  pointerEvents: "none",
}

export function CarouselItem({ item, index, itemWidth, isMobile = false }: CarouselItemProps) {
  const { title: itemTitle, subtitle: itemSubtitle, antes, despues } = item
  const itemHeight = isMobile ? ITEM_HEIGHT_MOBILE : ITEM_HEIGHT

  // Si itemWidth es 0, usar 100% (para grid layout)
  const width = itemWidth === 0 ? "100%" : `${itemWidth}px`

  // Teléfono: mini carrusel (antes / después a todo el ancho, se desliza con snap) para ver mejor cada foto
  const trackRef = useRef<HTMLDivElement>(null)
  const [slide, setSlide] = useState(0)
  const onScroll = () => {
    const el = trackRef.current
    if (!el) return
    setSlide(Math.round(el.scrollLeft / Math.max(el.clientWidth, 1)))
  }
  const goTo = (i: number) => {
    const el = trackRef.current
    if (el) el.scrollTo({ left: i * el.clientWidth, behavior: "smooth" })
  }

  return (
    <div
      style={{
        width: width,
        display: "flex",
        flexDirection: "column",
        alignItems: "flex-start",
      }}
    >
      {/* Contenedor de imagen: antes y después lado a lado */}
      <div
        style={{
          width: "100%",
          height: `${itemHeight}px`,
          borderRadius: isMobile ? "6px" : 0,
          overflow: "hidden",
          position: "relative",
          display: "flex",
          gap: "4px",
        }}
      >
        {isMobile ? (
          <>
            <div
              ref={trackRef}
              onScroll={onScroll}
              className="ba-track"
              style={{
                display: "flex",
                width: "100%",
                height: "100%",
                overflowX: "auto",
                scrollSnapType: "x mandatory",
                scrollbarWidth: "none",
                WebkitOverflowScrolling: "touch",
                overscrollBehaviorX: "contain",
              }}
            >
              {[
                { src: antes, label: "Antes" },
                { src: despues, label: "Después" },
              ].map((s) => (
                <div key={s.label} style={{ position: "relative", flex: "0 0 100%", height: "100%", scrollSnapAlign: "center" }}>
                  {s.src && (
                    <img
                      src={s.src}
                      alt={`${itemTitle} — ${s.label.toLowerCase()}`}
                      loading="lazy"
                      decoding="async"
                      draggable={false}
                      style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
                    />
                  )}
                  <span style={labelStyle}>{s.label}</span>
                </div>
              ))}
            </div>
            {/* puntos: cuál se ve y tocables para pasar */}
            <div style={{ position: "absolute", bottom: "12px", right: "12px", display: "flex", gap: "6px", padding: "6px 8px", borderRadius: "999px", backgroundColor: "rgba(7, 17, 28, 0.45)", backdropFilter: "blur(6px)", WebkitBackdropFilter: "blur(6px)" }}>
              {[0, 1].map((i) => (
                <button
                  key={i}
                  type="button"
                  aria-label={i === 0 ? "Ver antes" : "Ver después"}
                  onClick={() => goTo(i)}
                  style={{ width: slide === i ? "16px" : "6px", height: "6px", padding: 0, border: 0, borderRadius: "3px", backgroundColor: slide === i ? "#fff" : "rgba(255,255,255,0.5)", transition: "width 200ms ease-out, background-color 200ms ease-out", cursor: "pointer" }}
                />
              ))}
            </div>
          </>
        ) : (
        <>
        <div style={{ position: "relative", flex: "1 1 0", height: "100%", borderRadius: "6px", overflow: "hidden", background: "#e6e6e6" }}>
          {antes && (
            <img
              src={antes}
              alt={`${itemTitle} — antes`}
              loading="lazy"
              decoding="async"
              style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
            />
          )}
          <span style={labelStyle}>Antes</span>
        </div>
        <div style={{ position: "relative", flex: "1 1 0", height: "100%", borderRadius: "6px", overflow: "hidden", background: "#e6e6e6" }}>
          {despues && (
            <img
              src={despues}
              alt={`${itemTitle} — después`}
              loading="lazy"
              decoding="async"
              style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
            />
          )}
          <span style={labelStyle}>Después</span>
        </div>
        </>
        )}
      </div>

      {/* Pie igual a las tarjetas de casos de Instagram: título en mayúscula y dato en gris */}
      <div style={{ paddingTop: "14px", width: "100%", textAlign: "left", fontFamily: "Poppins, sans-serif" }}>
        <h3 style={{ margin: 0, fontSize: isMobile ? "16px" : "15px", fontWeight: 600, color: "#0b0b0c", textTransform: "uppercase", letterSpacing: "0.01em", lineHeight: 1.3 }}>
          {itemTitle}
        </h3>
        <p style={{ margin: "4px 0 0", fontSize: "13px", color: "rgba(11,11,12,0.55)" }}>
          {itemSubtitle.replace(/[()]/g, "")}
        </p>
      </div>
    </div>
  )
}
