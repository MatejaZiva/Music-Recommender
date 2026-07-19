import { useState, useEffect } from "react";
import useStore from "../../store/store";
import getImageUrl from "../../utils/getImageUrl";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useImageUrl } from "../../utils/useImageUrl";


export default function Favourites({ listOfSongs = [], listOfAlbums = [] }) {
  const navigate = useNavigate();
  const songs = [...listOfSongs];
  const albums = [...listOfAlbums];
  const {t} = useTranslation();

  while (songs.length < 4) songs.push(null);
  while (albums.length < 2) albums.push(null);

  const renderItem = (item, placeholderClass, imageClass) => {
    return item ? (
      <div className="flex-col-center section-title">
        <img
          // src={getImageUrl(item.pictureLocation)}
          src={useImageUrl(item.pictureLocation)}
          alt={item.name}
          className={imageClass}
        />
        <p>{item.name}</p>
      </div>
    ) : (
      <>
        <div className={placeholderClass} />
        <p />
      </>
    );
  };

  return (
    <div className="favourites">
      <div className="section-title">{t("Favourite Songs")}</div>
      <div className="grid songs-grid">
        {songs.map((song, i) => (
          <div className="card clickable" key={song?.id ?? i}   onClick={() => navigate(`/song/${song.id}`)}>
            {renderItem(song, "placeholder", "media")}
          </div>
        ))}
      </div>

      <div className="section-title">{t("Favourite Albums")}</div>
      <div className="grid albums-grid">
        {albums.map((album, i) => (
          <div
            className="card clickable"
            key={album?.id ?? i}
            onClick={() => navigate(`/catalog/album/${album.id}`)}
          >
            {renderItem(album, "placeholder small", "media")}
          </div>
        ))}
      </div>
    </div>
  );
}
