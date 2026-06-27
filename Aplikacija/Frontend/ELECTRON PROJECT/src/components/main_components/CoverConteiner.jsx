import useStore from '../../store/store';
import imageNull from '../../assets/prodigy-fat_of_the_land.jpg'
import getImageUrl from '../../utils/getImageUrl';
import testImage from '../../assets/depecheMode.png'
import { useNavigate } from 'react-router-dom';

export default function CoverContainer({ cover, className = "" }) {
    const navigate = useNavigate();
    const currentSong = useStore((s) => s.currentSong); 
    const currentAlbum = useStore((s) => s.currentAlbum); 
    const imgSrc = getImageUrl(currentSong?.pictureLocation);
    console.log("IMAGE SRC", imgSrc);
    console.log(currentAlbum);

    return (
    <div className={`cover-container ${className}`}>
      <img src={imgSrc || imageNull} className='clickable' onClick={() => navigate(`/catalog/album/7`)} />    
    </div>
  );
}