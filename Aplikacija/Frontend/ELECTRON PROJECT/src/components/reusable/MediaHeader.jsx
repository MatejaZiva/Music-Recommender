import { useNavigate } from "react-router-dom";
import { useRef, useState } from "react";

import albumAlternative from "../../assets/albumAlternative.jpg";
import playlistAlternative from "../../assets/playlistAlternative.jpg";
import songAlternative from "../../assets/songAlternative.jpg";
import { getCoverColors } from "../../utils/getCoverColors";
import { getColorSync, getPaletteSync } from "colorthief";
import { likeAlbum, unlikeAlbum } from "../../api/albumApi";
import { useEffect } from "react";
import getImageUrl from "../../utils/getImageUrl";
import { Play, Star } from "lucide-react";
import {
  likeSong,
  postAlbumToPage,
  postSongToPage,
  removeAlbumFromPage,
  removeSongFromPage,
  unlikeSong,
} from "../../api/userApi";

export default function MediaHeader({
  item,
  type,
  editMode,
  setHeaderDraft,
  setCoverFile,
  isStandard,
  isLiked,
  isFavorited,
}) {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);
  const [colors, setColors] = useState(null);
  const [liked, setLiked] = useState(isLiked);
  const imgRef = useRef(null);
  const [favorited, setFavorited] = useState(isFavorited);
  const isAlbum = type === "album";
  const isPlaylist = type === "playlist";
  const isSong = type === "song";

  useEffect(() => {
    setLiked(isLiked);
  }, [isLiked]);

  useEffect(() => {
    setFavorited(isFavorited);
  }, [isFavorited]);

  const handleToggleFavorite = async () => {
    const previous = favorited;
    setFavorited(!previous); // Optimistički UI

    try {
      if (previous) {
        // OVO MORAŠ DA IMPLEMENTIRAŠ u userApi:
        if (type === "album") await removeAlbumFromPage(item.id);
        if (type === "song") removeSongFromPage(item.id);
        console.log("Removing from favorites...");
      } else {
        // Tvoji postojeći pozivi
        if (isAlbum) await postAlbumToPage?.(item.id);
        if (isSong) await postSongToPage?.(item.id);
        console.log("Adding to favorites...");
      }
    } catch (err) {
      console.error(err);
      setFavorited(previous); // Vraća na staro ako pukne API
    }
  };

  async function handleLoad() {
    console.log("usao u handleLoad");
    if (!imgRef.current) return;

    // Čekamo da Vibrant završi posao
    const thiefColors = await getColorSync(imgRef.current);
    const thiefPalette = await getPaletteSync(imgRef.current, 6);
    const colors = await getCoverColors(imgRef.current);
    if (colors) {
      console.log("Cela paleta:", colors.palette);
      setColors(colors);

      // Sada u colors.palette imaš colors.palette.darkVibrant, colors.palette.muted itd.
    }
  }

  if (!item) return null;

  const fallbackPictureMap = {
    album: albumAlternative,
    playlist: playlistAlternative,
    song: songAlternative,
  };

  const imgSrc = getImageUrl(item.pictureLocation) || fallbackPictureMap[type];

  // COVER CHANGE
  const handleImageClick = () => {
    if (!editMode) return;
    fileInputRef.current?.click();
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // push up to parent
    setCoverFile?.(file);
  };

  // NAME CHANGE
  const handleNameChange = (e) => {
    setHeaderDraft?.((prev) => ({
      ...prev,
      name: e.target.value,
    }));
  };

  const handleToggleLike = async () => {
    const previous = liked;
    setLiked(!previous); // Optimistički UI

    try {
      if (previous) {
        // Unlike logika
        if (isAlbum) await unlikeAlbum(item.id);
        console.log("LOG ~ handleToggleLike ~ id:", item.id)
        if (isSong) await unlikeSong(item.id);
        console.log("LOG ~ handleToggleLike ~ id:", item.id)
      } else {
        // Like logika
        if (isAlbum) await likeAlbum(item.id);
        console.log("LOG ~ handleToggleLike ~ id:", item.id)
        if (isSong) await likeSong(item.id);
        console.log("LOG ~ handleToggleLike ~ id:", item.id)
      }
      console.log("Like/Unlike action successful");
    } catch (err) {
      console.error("Greška pri lajkovanju:", err);
      setLiked(previous); // Vraća na staro ako pukne API
    }
  };

  const handlePlayListOfSongs = () => {};

  // VISIBILITY CHANGE (playlist only)
  const handleVisibilityChange = (e) => {
    setHeaderDraft?.((prev) => ({
      ...prev,
      visibility: e.target.value,
    }));
  };

  return (
    <div className="media-header flex-row">
      {/* hidden input */}
      <input
        type="file"
        ref={fileInputRef}
        style={{ display: "none" }}
        onChange={handleFileChange}
      />

      <img
        ref={imgRef}
        onLoad={handleLoad}
        src={imgSrc}
        alt={item.name}
        className={`media-cover ${editMode ? "editable" : ""}`}
        onClick={handleImageClick}
        onError={(e) => (e.currentTarget.src = fallbackPictureMap[type])}
      />
      {colors?.palette && 1 === 2 && (
        <div style={{ display: "flex", gap: "6px", marginTop: "10px" }}>
          {Object.entries(colors.palette).map(([name, value]) => (
            <div key={name} style={{ textAlign: "center" }}>
              <div
                style={{
                  width: "40px",
                  height: "40px",
                  backgroundColor: value,
                  borderRadius: "6px",
                  border: "1px solid #333",
                }}
              />
              <small style={{ fontSize: "10px" }}>{name}</small>
            </div>
          ))}
        </div>
      )}

      {isSong && (
        <>
          <div
            className="clickable"
            style={{ color: colors?.palette?.darkVibrant }}
            onClick={() => navigate(`/user/artist/${item?.artistId}`)} // ili kako već vodiš na artista
          >
            {item.artist}
          </div>

          <div
            className="clickable"
            onClick={() => navigate(`/catalog/album/${item?.albumId}`)} // ili odgovarajuća ruta
          >
            {item.albumName}
          </div>
        </>
      )}

      {editMode && (
        <div
          style={{ color: colors?.palette?.darkVibrant }}
          className="cover-overlay"
        >
          {" "}
          Change photo
        </div>
      )}

      <div className="media-header-info p-10">
        {/* NAME */}
        {editMode ? (
          <input
            className="media-title-input"
            value={item.name}
            onChange={handleNameChange}
          />
        ) : (
          <h1>{item.name}</h1>
        )}

        {/* OWNER */}
        <div
          style={{ color: colors?.palette?.darkVibrant }}
          className="clickable"
          onClick={() => navigate(-1)}
        >
          {item.ownerName}
        </div>
        {isStandard && (isAlbum || isSong) && (
          <>
            {/* Like dugme */}
            <button className="glass-button" onClick={handleToggleLike}>
              <Star fill={liked ? "currentColor" : "none"} strokeWidth={2} />
            </button>

            {/* Favorite dugme - dinamičko */}
            <button className="glass-button" onClick={handleToggleFavorite}>
              {favorited ? "Remove from Favourites" : "Add to Favourites"}
            </button>
          </>
        )}
        {isStandard && isPlaylist && (
          <button className="glass-button" onClick={() => navigate(-1)}>
            Add to library
          </button>
        )}

        {/* PLAYLIST VISIBILITY */}
        {type === "playlist" && editMode ? (
          <select value={item.visibility} onChange={handleVisibilityChange}>
            <option value="public">public</option>
            <option value="private">private</option>
          </select>
        ) : (
          type === "playlist" && <div>{item.visibility}</div>
        )}

        <button className="glass-button" onClick={handlePlayListOfSongs}>
          <Play />
        </button>

        {type === "song" && (
          <div className="clickable" onClick={() => navigate(-1)}>
            {item.album}
          </div>
        )}
      </div>
    </div>
  );
}
