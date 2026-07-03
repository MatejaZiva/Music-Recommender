import useStore from "../../store/store";
import getImageUrl from "../../utils/getImageUrl";
import testImage from "../../assets/depecheMode.png";
import { useNavigate } from "react-router-dom";
import { getCoverColors } from "../../utils/getCoverColors";
import { useRef } from "react";
import { getColorSync, getPaletteSync, getSwatches } from "colorthief";


export default function CoverContainer({ cover, className = "" }) {
  const navigate = useNavigate();
  const currentSong = useStore((s) => s.currentSong);
  const imgSrc = getImageUrl(currentSong?.pictureLocation);
  const imgRef = useRef(null);
  const setSwatches = useStore((s) => s.setSwatches);
const emptyImage =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='300' height='300'%3E%3Crect width='100%25' height='100%25' fill='%23d9d9d9'/%3E%3C/svg%3E";

  async function handleLoad() {
    ("usao u handleLoad");
    if (!imgRef.current) return;
    
    // Čekamo da biblioteka završi posao
    const swatches = await getSwatches(imgRef.current);

    if (swatches) {
      const cssPalette = {};

      for (const [role, swatch] of Object.entries(swatches)) {
        if (swatch) {
          let colorValue = null;

          // PROVERA I POZIV FUNKCIJE:
          // Ako je hex funkcija, pozivamo je sa () da bismo dobili string
          if (typeof swatch.hex === "function") {
            colorValue = swatch.hex(); 
          } 
          // Ako je slučajno običan string, samo ga dodeljujemo
          else if (typeof swatch.hex === "string") {
            colorValue = swatch.hex;
          } 
          // U slučaju da je zakopano u color objektu
          else if (swatch.color && typeof swatch.color.hex === "function") {
            colorValue = swatch.color.hex();
          }

          cssPalette[role] = colorValue;
        } else {
          // Ako paleta vrati null (kao kod tvog LightVibrant-a)
          cssPalette[role] = null; 
        }
      }

      ("SADA je spremno za CSS:", cssPalette);
      setSwatches(cssPalette);
    }
  }

  return (
    <div className={`cover-container ${className}`}>
  {imgSrc && (
    <img
      ref={imgRef}
      src={imgSrc}
      onLoad={handleLoad}
      crossOrigin="anonymous"
    />
  )}
</div>
  );
}