import React from "react";

const LOGO_URL = "https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/699796dd50ed905adc64cbea/b77565cc4_Artboard1copy14.png";

export function OrBoxIcon({ size = 32 }) {
  return (
    <img
      src={LOGO_URL}
      alt="OrBox"
      style={{ height: size, width: "auto", objectFit: "contain" }}
    />
  );
}

export function OrBoxLogoFull({ height = 36 }) {
  return (
    <div className="flex items-center gap-1">
      <img
        src={LOGO_URL}
        alt="OrBox"
        style={{ height, width: "auto", objectFit: "contain" }}
      />
      <span style={{ fontSize: height * 0.45, fontWeight: 800, color: "#BFFF00", letterSpacing: "-0.02em", lineHeight: 1 }}>
        Fit
      </span>
    </div>
  );
}

export default OrBoxIcon;