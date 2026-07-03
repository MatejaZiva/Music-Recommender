import useStore from "../../store/store";
import imageNull from "../../assets/prodigy-fat_of_the_land.jpg";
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

  async function handleLoad() {
    console.log("usao u handleLoad");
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

      console.log("SADA je spremno za CSS:", cssPalette);
      setSwatches(cssPalette);
    }
  }

  return (
    <div className={`cover-container ${className}`}>
      <img
        ref={imgRef}
        src={imgSrc || imageNull}
        className="clickable"
        onClick={() => {
          navigate(`/catalog/album/${currentSong?.albumId}`);
        }}
        onLoad={handleLoad}
        crossOrigin="anonymous"
      />
    </div>
  );
}