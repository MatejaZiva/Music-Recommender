import { useNavigate } from "react-router-dom";
import { useRef, useState, useEffect } from "react";
import { Play, Star } from "lucide-react";
import { getColorSync, getPaletteSync } from "colorthief";

import albumAlternative from "../../assets/albumAlternative.jpg";
import playlistAlternative from "../../assets/playlistAlternative.jpg";
import songAlternative from "../../assets/songAlternative.jpg";
import { getCoverColors } from "../../utils/getCoverColors";
import getImageUrl from "../../utils/getImageUrl";

// ISPRAVLJENI UVOZI:
import { likeAlbum, unlikeAlbum } from "../../api/albumApi";
import { deleteAlbum, deletePlaylist } from "../../api/adminApi"; 

import useStore from "../../store/store";
import {
  likeSong,
  postAlbumToPage,
  postSongToPage,
  removeAlbumFromPage,
  removeSongFromPage,
  unlikeSong,
} from "../../api/userApi";

import { DeleteItem } from "../AdminFunctions";

export default function MediaHeader({
  item,
  type,
  songs = [],
  editMode,
  setHeaderDraft,
  setCoverFile,
  isStandard,
  isLiked,
  isFavorited,
  isAdmin,
  isArtist,
}) {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);
  const [colors, setColors] = useState(null);
  const [liked, setLiked] = useState(isLiked);
  const imgRef = useRef(null);
  const [favorited, setFavorited] = useState(isFavorited);
  
  const user = useStore((s) => s.user);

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
    setFavorited(!previous); 

    try {
      if (previous) {
        if (type === "album") await removeAlbumFromPage(item.id);
        if (type === "song") await removeSongFromPage(item.id);
        ("Removing from favorites...");
      } else {
        if (isAlbum) await postAlbumToPage?.(item.id);
        if (isSong) await postSongToPage?.(item.id);
        ("Adding to favorites...");
      }
    } catch (err) {
      console.error(err);
      setFavorited(previous); 
    }
  };

  async function handleLoad() {
    if (!imgRef.current) return;
    const thiefColors = await getColorSync(imgRef.current);
    const thiefPalette = await getPaletteSync(imgRef.current, 6);
    const generatedColors = await getCoverColors(imgRef.current);
    if (generatedColors) {
      setColors(generatedColors);
    }
  }

  if (!item) return null;

  const fallbackPictureMap = {
    album: albumAlternative,
    playlist: playlistAlternative,
    song: songAlternative,
  };

  const imgSrc = getImageUrl(item.pictureLocation) || fallbackPictureMap[type];

  const handleImageClick = () => {
    if (!editMode) return;
    fileInputRef.current?.click();
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setCoverFile?.(file);
  };

  const handleNameChange = (e) => {
    setHeaderDraft?.((prev) => ({
      ...prev,
      name: e.target.value,
    }));
  };

  const handleToggleLike = async () => {
    const previous = liked;
    setLiked(!previous); 

    try {
      if (previous) {
        if (isAlbum) await unlikeAlbum(item.id);
        if (isSong) await unlikeSong(item.id);
      } else {
        if (isAlbum) await likeAlbum(item.id);
        if (isSong) await likeSong(item.id);
      }
      ("Like/Unlike action successful");
    } catch (err) {
      console.error("Greška pri lajkovanju:", err);
      setLiked(previous); 
    }
  };

  const handlePlayListOfSongs = async () => {
    const store = useStore.getState();
    
    if (isSong) {
      await store.playSong(item);
    } else if ((isAlbum || isPlaylist || type === "liked-songs") && songs.length > 0) {
      await store.playFromList(songs, 0);
    }
  };

  const handleVisibilityChange = (e) => {
    setHeaderDraft?.((prev) => ({
      ...prev,
      visibility: e.target.value,
    }));
  };

  return (
    <div className="media-header flex-row" style={{ alignItems: "flex-end", gap: "24px", position: "relative" }}>
      <input
        type="file"
        ref={fileInputRef}
        style={{ display: "none" }}
        onChange={handleFileChange}
      />

      {/* 1. SLIKA I OVERLAY */}
      <div style={{ position: "relative" }}>
        <img
          ref={imgRef}
          onLoad={handleLoad}
          src={imgSrc}
          alt={item.name}
          className={`media-cover ${editMode ? "editable" : ""}`}
          onClick={handleImageClick}
          onError={(e) => (e.currentTarget.src = fallbackPictureMap[type])}
        />
        {editMode && (
          <div
            style={{ color: colors?.palette?.lightVibrant }}
            className="cover-overlay"
          >
            Change photo
          </div>
        )}
      </div>

      <div 
        className="media-header-info p-10" 
        style={{ display: "flex", flexDirection: "column", gap: "8px", flex: 1 }}
      >
        
        {editMode ? (
          <input
            className="media-title-input"
            value={item.name}
            onChange={handleNameChange}
            style={{ fontSize: "3rem", fontWeight: "bold" }}
          />
        ) : (
          <h1 style={{ margin: 0, fontSize: "3.5rem", fontWeight: "900", lineHeight: "1.1" }}>
            {item.name}
          </h1>
        )}

        <div style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "1.1rem", fontWeight: "500" }}>
          {isSong ? (
            <>
              <span
                className="clickable"
                style={{ color: colors?.palette?.lightVibrant || "#fff" }}
                onClick={() => navigate(`/user/artist/${item?.artistId}`)}
              >
                {item.artist}
              </span>
              <span>•</span>
              <span
                className="clickable"
                style={{ opacity: 0.8 }}
                onClick={() => navigate(`/catalog/album/${item?.albumId}`)}
              >
                {item.albumName}
              </span>
            </>
          ) : (
            <span
              style={{ color: colors?.palette?.lightVibrant || "#fff" }}
              className="clickable"
              onClick={() => navigate(-1)}
            >
              {item.ownerName}
            </span>
          )}

          {/* PLAYLIST VISIBILITY */}
          {type === "playlist" && (
            <>
              <span>•</span>
              {editMode ? (
                <select value={item.visibility} onChange={handleVisibilityChange} style={{ background: "transparent", color: "inherit", border: "1px solid #555", borderRadius: "4px" }}>
                  <option value="public">Public</option>
                  <option value="private">Private</option>
                </select>
              ) : (
                <span style={{ opacity: 0.8, textTransform: "capitalize" }}>{item.visibility}</span>
              )}
            </>
          )}
        </div>

        {/* DUGMIĆI (Akcije) */}
        <div style={{ display: "flex", alignItems: "center", gap: "16px", marginTop: "12px", flexWrap: "wrap", width: "100%" }}>
          
          <button 
            className="glass-button" 
            onClick={handlePlayListOfSongs}
            style={{ borderRadius: "50%", padding: "14px", display: "flex", alignItems: "center", justifyContent: "center" }}
            disabled={(isAlbum || isPlaylist) && songs.length === 0}
          >
            <Play fill="currentColor" size={24} />
          </button>

          {isStandard && (isAlbum || isSong) && (
            <>
              <button 
                className="glass-button" 
                onClick={handleToggleLike}
                style={{ padding: "10px", display: "flex", alignItems: "center", justifyContent: "center" }}
              >
                <Star fill={liked ? "currentColor" : "none"} strokeWidth={2} size={20} />
              </button>

              <button className="glass-button" onClick={handleToggleFavorite} style={{ padding: "8px 16px" }}>
                {favorited ? "Remove from Favourites" : "Add to Favourites"}
              </button>
            </>
          )}

          {isStandard && isPlaylist && (
            <button className="glass-button" onClick={() => navigate(-1)} style={{ padding: "8px 16px" }}>
              Add to library
            </button>
          )}

          {/* UPEČATLJIV ADMIN PANEL */}
          {isAdmin && (isAlbum || isPlaylist) && (
            <div style={{
              marginLeft: "auto", 
              padding: "10px 20px",
              backgroundColor: "rgba(255, 77, 77, 0.15)",
              border: "2px solid #ff4d4d",
              borderRadius: "12px",
              display: "flex",
              alignItems: "center",
              gap: "15px",
            }}>
              <span style={{ color: "#ff4d4d", fontWeight: "900", fontSize: "1rem", letterSpacing: "1px" }}>
                ADMIN PANEL:
              </span>
              <DeleteItem 
                itemId={item.id}
                deleteAction={isAlbum ? deleteAlbum : deletePlaylist}
                onDeleted={() => navigate(-1)}
                label={`DELETE ${type.toUpperCase()}`}
                itemName={type}
              />
            </div>
          )}

        </div>
      </div>
    </div>
  );
}