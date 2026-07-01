import useStore from "../../store/store";
import imageNull from "../../assets/prodigy-fat_of_the_land.jpg";
import getImageUrl from "../../utils/getImageUrl";
import testImage from "../../assets/depecheMode.png";
import { useNavigate } from "react-router-dom";
import { getCoverColors } from "../../utils/getCoverColors";
import { useRef } from "react";

export default function CoverContainer({ cover, className = "" }) {
  const navigate = useNavigate();
  const currentSong = useStore((s) => s.currentSong);
  const currentAlbum = useStore((s) => s.currentAlbum);
  const imgSrc = getImageUrl(currentSong?.pictureLocation);
  const imgRef = useRef(null);

  async function handleLoad() {
    console.log("usao u handleLoad");
    if (!imgRef.current) return;
    
    // Čekamo da Vibrant završi posao
    const colors = await getCoverColors(imgRef.current);

    if (colors) {
      console.log("Cela paleta:", colors.palette);
      // Sada u colors.palette imaš colors.palette.darkVibrant, colors.palette.muted itd.
    }
  }

  return (
    <div className={`cover-container ${className}`}>
      <img
        ref={imgRef}
        src={imgSrc || imageNull}
        className="clickable"
        onClick={() => {
          console.log("klik");
          navigate(`/catalog/album/${currentSong?.albumId}`);
        }}
        onLoad={handleLoad}
        crossOrigin="anonymous"
      />
    </div>
  );
}
