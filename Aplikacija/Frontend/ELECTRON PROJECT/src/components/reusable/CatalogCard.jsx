import { useNavigate } from "react-router-dom";
import useStore from "../../store/store";
import { useState, useRef, useEffect } from "react";
import getImageUrl from "../../utils/getImageUrl";
import albumAlternative from "../../assets/albumAlternative.jpg";
import playlistAlternative from "../../assets/playlistAlternative.jpg";
import { fetchAlbumDetails } from "../../api/fetchInfo/fetchAlbumDetails";
import { sendcopyPlaylist } from "../../api/sendInfo/playlist/sendCopyPlaylist";
import { sendDeletePlaylist } from "../../api/sendInfo/playlist/sendDeletePlaylist";
import { useImageUrl } from "../../utils/useImageUrl";

export default function CatalogCard({ item, type }) {
  const navigate = useNavigate();
  const user = useStore((s) => s.user);
  const fallbackPictureMap = {
    album: albumAlternative,
    playlist: playlistAlternative,
  };
  const imgSrc = useImageUrl(item.pictureLocation) || fallbackPictureMap[type];
  const handleClick = async () => {
    if (type === "album") {
      navigate(`/catalog/album/${item.id}`);
    } else if (type === "playlist") {
      navigate(`/catalog/playlist/${item.id}/${item?.ownerId}`);
    }
  };



  return (
    <div className="catalog-card clickable" onClick={handleClick}>
      <div className="catalog-image">
        <img
          src={imgSrc}
          alt={item.name}
          onError={(e) => {
            e.currentTarget.src = fallbackPictureMap[type];
          }}
        />
      </div>

      <div className="catalog-name">{item.name}</div>
      {type === "playlist" && (
        <>

        </>
      )}
    </div>
  );
}
