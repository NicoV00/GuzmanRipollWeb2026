import { Box, Typography } from "@mui/material";
import { Link as RouterLink } from "react-router-dom";
import { phoneBtn, phoneBtnPrimaryLight } from "../UI/phoneButtons";
import "../UI/GlassButton.css";
import GrainFlowBackground from "../UI/GrainFlowBackground";

// Marca "+" de esquina
function CornerMark({ position }) {
  return (
    <Box
      aria-hidden
      sx={{
        position: "absolute",
        width: "16px",
        height: "16px",
        opacity: 0.55,
        zIndex: 3,
        pointerEvents: "none",
        ...position,
        "&::before, &::after": {
          content: '""',
          position: "absolute",
          backgroundColor: "rgba(245,247,251,0.85)",
        },
        "&::before": {
          left: "50%",
          top: 0,
          bottom: 0,
          width: "1px",
          transform: "translateX(-50%)",
        },
        "&::after": {
          top: "50%",
          left: 0,
          right: 0,
          height: "1px",
          transform: "translateY(-50%)",
        },
      }}
    />
  );
}

export default function CTAFinalHome() {
  /* teléfono: mismos botones que el hero (radio 6px), no pills */
  /* mismos botones que el hero mobile en todos los tamaños, un poco más grandes en desktop */
  const btnSize = { height: { xs: "40px", md: "44px" }, px: { xs: "16px", md: "20px" }, fontSize: { xs: "14px", md: "15px" } };
  return (
    <Box
      sx={{
        backgroundColor: "#FAFFFF",
        // Contenedor alineado al del footer: maxWidth 1920, px 20/70
        maxWidth: "1920px",
        mx: "auto",
        px: { xs: "10px", md: "70px" },
        pb: { xs: "40px", md: "64px" },
        pt: { xs: "20px", md: "40px" },
      }}
    >
      <Box
        sx={{
          position: "relative",
          overflow: "hidden",
          borderRadius: { xs: "16px", md: "20px" },
          // Squircle (corner smoothing iOS) — progressive enhancement, Chromium 139+
          cornerShape: "squircle",
          backgroundColor: "#030a19",
          minHeight: { xs: 0, md: "440px" },
          display: "flex",
          alignItems: "center",
          isolation: "isolate",
          // Velo oscuro arriba y abajo para legibilidad
          "&::before": {
            content: '""',
            position: "absolute",
            inset: 0,
            zIndex: 1,
            background:
              "linear-gradient(180deg, rgba(2, 4, 16, 0.32) 0%, rgba(2, 4, 16, 0.12) 40%, rgba(2, 4, 16, 0.38) 100%)",
            pointerEvents: "none",
          },
        }}
      >
        {/* El shader del hero (no el video): sombra al centro para que el titular se lea */}
        <Box sx={{ position: "absolute", inset: 0, zIndex: 0 }}>
          <GrainFlowBackground muted level={0.3} center={0.6} timeOffset={41} desktopOnly />
        </Box>

        <CornerMark position={{ top: "18px", left: "18px" }} />
        <CornerMark position={{ top: "18px", right: "18px" }} />
        <CornerMark position={{ bottom: "18px", left: "18px" }} />
        <CornerMark position={{ bottom: "18px", right: "18px" }} />

        <Box
          sx={{
            position: "relative",
            zIndex: 2,
            width: "100%",
            display: "grid",
            gridTemplateColumns: { xs: "1fr", md: "repeat(12, 1fr)" },
            alignItems: "center",
            columnGap: { xs: 0, md: "20px" },
            rowGap: "20px",
            // md sin padding lateral: las 12 columnas internas calzan con la grid global
            // (la card ocupa col 1→12), y el titular queda alineado a la columna 3.
            px: { xs: "16px", md: "48px", lg: 0 },
            py: { xs: "56px", md: "80px" },
          }}
        >
          {/* Titular */}
          <Typography
            sx={{
              gridColumn: "1 / -1",
              maxWidth: { xs: "none", md: "900px" },
              mx: "auto",
              fontFamily: "Poppins, sans-serif",
              fontWeight: 400,
              fontSize: { xs: "clamp(20px, 5.9vw, 26px)", md: "40px", lg: "46px", xl: "54px" },
              lineHeight: { xs: 1.2, md: 1.08 },
              letterSpacing: { xs: "-0.5px", md: "-2px" },
              color: "#F5F7FB",
              textAlign: "center",
              textWrap: "balance",
              mb: { xs: "4px", md: "12px" },
            }}
          >
            Tu mejor versión empieza con una consulta.
          </Typography>

          {/* Texto + botones */}
          <Box sx={{ gridColumn: "1 / -1", textAlign: "center" }}>
            <Typography
              sx={{
                fontFamily: "Poppins, sans-serif",
                fontSize: { xs: "14px", md: "16px" },
                lineHeight: 1.6,
                color: "rgba(245,247,251,0.85)",
                mb: "28px",
                maxWidth: { xs: "300px", md: "440px" },
                mx: "auto",
              }}
            >
              Diseñamos el plan ideal para vos.
            </Typography>

            <Box
              sx={{
                display: "flex",
                gap: { xs: "10px", md: "14px" },
                flexWrap: "nowrap",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Box component={RouterLink} to="/contacto" sx={{ ...phoneBtnPrimaryLight, ...btnSize }}>Agendar consulta</Box>
              <Box component={RouterLink} to="/procedimientos" className="glass-btn" sx={{ ...phoneBtn, ...btnSize }}>Ver procedimientos</Box>
            </Box>
          </Box>
        </Box>
      </Box>
    </Box>
  );
}
