import React from "react";

export default function GlassModal({
  isOpen,
  onClose,
  title,
  children,
  maxWidth = "450px", // Podrazumevana širina koju možeš lako pregaziti
}) {
  if (!isOpen) return null;

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        backgroundColor: "rgba(0, 0, 0, 0.45)",
        backdropFilter: "blur(8px)",
        WebkitBackdropFilter: "blur(8px)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 99999,
      }}
      // Klikom na pozadinu zatvaramo modal
      onClick={onClose}
    >
      <div
        style={{
          padding: "30px",
          maxWidth: maxWidth,
          width: "90%",
          textAlign: "center",
          display: "flex",
          flexDirection: "column",
          gap: "20px",
          background: "rgba(24, 20, 83, 0.85)",
          backdropFilter: "blur(25px)",
          WebkitBackdropFilter: "blur(25px)",
          borderRadius: "50px",
          border: "1px solid rgba(255, 255, 255, 0.15)",
          boxShadow:
            "0 20px 60px rgba(0, 0, 0, 0.55), inset 0 1px 0 rgba(255, 255, 255, 0.15)",
        }}
        // Sprečavamo da klik unutar samog modala okine onClose sa pozadine
        onClick={(e) => e.stopPropagation()}
      >
        {/* Renderujemo naslov samo ako je prosleđen */}
        {title && (
          <h3 style={{ color: "white", margin: 0, fontSize: "1.4rem" }}>
            {title}
          </h3>
        )}

        {/* Sav sadržaj (tekst, inputi, dugmići) upada ovde */}
        {children}
      </div>
    </div>
  );
}