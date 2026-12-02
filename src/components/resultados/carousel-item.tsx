"use client"

import React, { useRef, useState } from "react"

interface CarouselItemProps {
  item: { title: string; subtitle: string; antes?: string; despues?: string }
  index: number
  itemWidth: number
  isMobile?: boolean
}

const ITEM_HEIGHT = 525
const ITEM_HEIGHT_MOBILE = 460

const labelStyle: React.CSSProperties = {
  position: "absolute",
  bottom: "10px",
  left: "10px",
  padding: "4px 10px",
  borderRadius: "999px",
  backgroundColor: "rgba(7, 17, 28, 0.55)",
  backdropFilter: "blur(6px)",
  WebkitBackdropFilter: "blur(6px)",
  color: "#fff",
  fontSize: "11px",
  fontWeight: 500,
  letterSpacing: "0.6px",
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
          borderRadius: "12px",
          overflow: "hidden",
          position: "relative",
          background: "linear-gradient(to bottom, #B8BABB, #B0B2B3, #A9ABAC)",
          display: "flex",
          gap: "2px",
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
        <div style={{ position: "relative", width: "50%", height: "100%" }}>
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
        <div style={{ position: "relative", width: "50%", height: "100%" }}>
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

      {/* Título y subtítulo en layout horizontal */}
      <div
        style={{
          paddingTop: "12px",
          width: "100%",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-end",
          paddingBottom: "10px",
        }}
      >
        <h3
          style={{
            color: "black",
            fontSize: "18px",
            fontWeight: 500,
            lineHeight: 1.4,
            margin: 0,
            fontFamily: "Poppins, sans-serif",
            textAlign: "left",
          }}
        >
          {itemTitle}
        </h3>
        <p
          style={{
            color: "black",
            fontSize: "14px",
            fontWeight: 500,
            lineHeight: 1.4,
            margin: 0,
            fontFamily: "Poppins, sans-serif",
            textAlign: "right",
          }}
        >
          {itemSubtitle}
        </p>
      </div>

      {/* Línea separadora negra */}
      <div
        style={{
          width: "100%",
          height: "0.2px",
          backgroundColor: "black",
        }}
      />
    </div>
  )
}
