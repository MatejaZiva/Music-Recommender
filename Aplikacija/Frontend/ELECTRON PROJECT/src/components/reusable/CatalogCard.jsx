import { useNavigate } from "react-router-dom";
import useStore from "../../store/store";
import { useState, useRef, useEffect } from "react";
import getImageUrl from "../../utils/getImageUrl";
import albumAlternative from "../../assets/albumAlternative.jpg"
import playlistAlternative from "../../assets/playlistAlternative.jpg"
import { fetchAlbumDetails } from "../../api/fetchInfo/fetchAlbumDetails";
export default function CatalogCard({ item, type }) {
  const navigate = useNavigate();

  const fallbackPictureMap = {
  album: albumAlternative,
  playlist: playlistAlternative
};
  const imgSrc = getImageUrl(item.pictureLocation) || fallbackMap[type];
  const handleClick = async () => {
    if (type === "album") {
        // navigate(`/album/${item.id}`);
        console.log(await fetchAlbumDetails(item.id));
    } else if (type === "playlist") {
        console.log(await fetchAlbumDetails(item.id));
    }
  };

  return (
    <div className="catalog-card clickable" onClick={handleClick}>
      <div className="catalog-image">
        <img src={imgSrc} alt={item.name} 
        onError={(e) => {e.currentTarget.src = fallbackPictureMap[type];}}/>
      </div>

      <div className="catalog-name">
        {item.name}
      </div>
    </div>
  );
}