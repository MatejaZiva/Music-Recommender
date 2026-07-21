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
  // const imgSrc = getImageUrl(currentSong?.pictureLocation);
  const imgSrc = getImageUrl(currentSong?.pictureLocation);
  const imgRef = useRef(null);
    const setSwatches = useStore((s) => s.setSwatches);

  function handleLoad() {
    if (!imgRef.current) return;
    
    // Zovemo našu novu funkciju
    const colors = getThiefColors(imgRef.current);

    if (colors) {
      // Šaljemo izvučene boje u Zustand store
      setSwatches({
        vibrant1: colors.vibrant1,
        vibrant2: colors.vibrant2,
        dark: colors.dark,
      });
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
          alt="Album Cover"
        />
      )}
    </div>
  );
}
