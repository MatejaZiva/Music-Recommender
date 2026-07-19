import useStore from "../../store/store";
import getImageUrl from "../../utils/getImageUrl";
import testImage from "../../assets/depecheMode.png";
import { useNavigate } from "react-router-dom";
import { getCoverColors } from "../../utils/getCoverColors";
import { useRef } from "react";
import { getColorSync, getPaletteSync, getSwatches } from "colorthief";
import { useImageUrl } from "../../utils/useImageUrl";


export default function CoverContainer({ cover, className = "" }) {
  const navigate = useNavigate();
  const currentSong = useStore((s) => s.currentSong);
  // const imgSrc = getImageUrl(currentSong?.pictureLocation);
  const imgSrc = useImageUrl(currentSong?.pictureLocation);
  const imgRef = useRef(null);
  const setSwatches = useStore((s) => s.setSwatches);
const emptyImage =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='300' height='300'%3E%3Crect width='100%25' height='100%25' fill='%23d9d9d9'/%3E%3C/svg%3E";

  async function handleLoad() {
    if (!imgRef.current) return;
    
    const swatches = await getSwatches(imgRef.current);

    if (swatches) {
      const cssPalette = {};

      for (const [role, swatch] of Object.entries(swatches)) {
        if (swatch) {
          let colorValue = null;

          if (typeof swatch.hex === "function") {
            colorValue = swatch.hex(); 
          } 
          else if (typeof swatch.hex === "string") {
            colorValue = swatch.hex;
          } 
          else if (swatch.color && typeof swatch.color.hex === "function") {
            colorValue = swatch.color.hex();
          }

          cssPalette[role] = colorValue;
        } else {
          cssPalette[role] = null; 
        }
      }

      setSwatches(cssPalette);
    }
  }

  return (
    <div className={`cover-container ${className}`}>
  {imgSrc && (
    <img
    className="clickable"
      ref={imgRef}
      src={imgSrc}
      onLoad={handleLoad}
      crossOrigin="anonymous"
      onClick={() => navigate(`catalog/album/${currentSong?.albumId}`)}
    />
  )}
</div>
  );
}