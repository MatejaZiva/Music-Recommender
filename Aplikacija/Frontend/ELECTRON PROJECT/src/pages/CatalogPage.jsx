import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { DndContext, closestCorners } from "@dnd-kit/core";
import {
  restrictToVerticalAxis,
  restrictToParentElement,
} from "@dnd-kit/modifiers";
import { arrayMove } from "@dnd-kit/sortable";
import { Pencil } from "lucide-react";

import MediaHeader from "../components/reusable/MediaHeader";
import SongList from "../components/SongList";
import useStore from "../store/store";
import { fetchAlbumDetails } from "../api/fetchInfo/fetchAlbumDetails";
import { fetchPlaylistDetails } from "../api/fetchInfo/fetchPlaylistDetails";
import { getAllLikedSongs } from "../api/userApi";
import { sendUpdatePlaylistCover } from "../api/sendInfo/playlist/sendUpdatePlaylistCover";
import { sendUpdatePlaylistHeader } from "../api/sendInfo/playlist/sendUpdatePlaylistHeader";
import { sendUpdatePlaylistOrder } from "../api/sendInfo/playlist/sendUpdatePlaylistOrder";
import { sendRemoveSongInPlaylist } from "../api/sendInfo/playlist/sendRemoveSongInPlaylist";
import { sendcopyPlaylist } from "../api/sendInfo/playlist/sendCopyPlaylist";
import { sendDeletePlaylist } from "../api/sendInfo/playlist/sendDeletePlaylist";
import { deletePlaylist } from "../api/adminApi";
import { deleteArtistAlbum } from "../api/albumApi";
import { useTranslation } from "react-i18next";

const CatalogPage = () => {
  const { type, id, ownerId } = useParams();
  const user = useStore((s) => s.user);
  const navigate = useNavigate();

  const [uiSongs, setUiSongs] = useState([]);
  const [data, setData] = useState({ header: null, songs: [] });
  const [editMode, setEditMode] = useState(false);
  const [deletedSongs, setDeletedSongs] = useState([]);
  const [coverFile, setCoverFile] = useState(null);
  const [headerDraft, setHeaderDraft] = useState(null);

  const isPlaylist = type === "playlist";
  const isAlbum = type === "album";
  const isLikedSongs = type === "liked-songs";
  const { t } = useTranslation();
  
  const isStandard = user?.typeOfUser === "standard";
  const isAdmin =
    user?.typeOfUser === "administrator" || user?.typeOfUser === "admin";

  const isEditable = (isPlaylist || isAlbum) && user?.id == ownerId;

  useEffect(() => {
    const load = async () => {
      try {
        if (isPlaylist) {
          const res = await fetchPlaylistDetails(id, ownerId);
          const mapped = {
            header: res.header,
            songs: res.songs.map((s) => {
              return {
                id: s.id,
                name: s.songName,
                artist: s.ownerName || s.artist,
                artistId: s.userId || s.ownerId || s.artistId,
                ownerId: s.artistId || s.userId || s.userId,
                userId: s.artistId || s.userId || s.ownerId,
                albumId: s.albumId,
                pictureLocation: s.pictureLocation,
              };
            }),
          };
          
          setData(mapped);
          setUiSongs(mapped.songs);
        } else if (isAlbum) {
          const res = await fetchAlbumDetails(id);
          const albumOwnerId = res.albumInfo.ownerId; 
          console.log("album info", res.albumInfo);

          const mapped = {
            albumInfo: res.albumInfo,
            songs: res.songs.map((s) => ({
              ...s, 
              artist: res.albumInfo.ownerName,
              artistId: albumOwnerId,
              ownerId: albumOwnerId,
              pictureLocation: res.albumInfo.pictureLocation,
            })),
          };
          setData(mapped);
          setUiSongs(mapped.songs);
        } else if (isLikedSongs) {
          const songs = await getAllLikedSongs();
          console.log("pjesme:", songs);
          const songsArray = songs ? Object.values(songs) : [];
          const mapped = {
            header: { name: "Liked Songs", ownerName: user?.username || "You" },
            songs: songsArray.map((s) => ({
              id: s.id,
              name: s.name,
              artist: s.artist,
              pictureLocation: s.pictureLocation,
              albumId: s.albumId,
              artistId: s.artistId
            })),
          };
          setData(mapped);
          setUiSongs(mapped.songs);
        }
      } catch (error) {
        console.error("Greška pri učitavanju podataka:", error);
      }
    };
    load();
  }, [type, id, ownerId, isLikedSongs, user]);

  const handleDragEnd = ({ active, over }) => {
    if (!over || active.id === over.id) return;
    setUiSongs((prev) =>
      arrayMove(
        prev,
        prev.findIndex((s) => s.id === active.id),
        prev.findIndex((s) => s.id === over.id),
      ),
    );
  };

  const handleDeleteSong = (songId) => {
    setDeletedSongs((prev) => [...prev, songId]);
    setUiSongs((prev) => prev.filter((s) => s.id !== songId));
  };

  const toggleEdit = () => {
    if (!editMode) {
      setHeaderDraft(structuredClone(data.header || data.albumInfo));
    } else {
      setUiSongs(data.songs);
      setDeletedSongs([]);
    }
    setEditMode(!editMode);
  };

  const handleSave = async () => {
    if (isPlaylist) {
      if (headerDraft)
        await sendUpdatePlaylistHeader(
          id,
          headerDraft.name,
          headerDraft.visibility,
        );
      if (coverFile) await sendUpdatePlaylistCover(id, coverFile);

      if (deletedSongs.length > 0)
        await sendRemoveSongInPlaylist(id, deletedSongs);

      const finalUiSongs = uiSongs.filter((s) => !deletedSongs.includes(s.id));
      const originalSongs = data.songs.filter((s) => !deletedSongs.includes(s.id));

      const isOrderChanged = finalUiSongs.some(
        (song, index) => song.id !== originalSongs[index]?.id
      );

      if (isOrderChanged) {
        const finalOrder = finalUiSongs.map((s, index) => ({
          songid: s.id,
          ordersong: index,
        }));
        await sendUpdatePlaylistOrder(id, finalOrder);
      }

      setData((prev) => ({
        ...prev,
        header: headerDraft,
        songs: finalUiSongs,
      }));
      
      setDeletedSongs([]);
      setEditMode(false);
    }
  };

  const handleOwnerDelete = async () => {
    const confirmDelete = window.confirm(
      `Are you sure you want to delete this ${type}?`,
    );
    if (!confirmDelete) return;

    try {
      if (isPlaylist) {
        await sendDeletePlaylist(id);
      } else if (isAlbum) {
        await deleteArtistAlbum(id);
      }
      navigate(-1);
    } catch (err) {
      console.error("Failed to delete:", err);
    }
  };

  return (
    <div>
      {/* HEADER ZA ALBUME I PLAYLISTE */}
      {!isLikedSongs && (
        <MediaHeader
          item={editMode ? headerDraft : data.header || data.albumInfo}
          type={type}
          editMode={editMode}
          setHeaderDraft={setHeaderDraft}
          setCoverFile={setCoverFile}
          isStandard={isStandard}
          isAdmin={isAdmin} 
          songs={data?.songs}
          isLiked={data?.albumInfo?.albumLiked}
          isFavorited={data?.albumInfo?.albumFavorited}
        />
      )}

      {/* NOVI HEADER SPECIJALNO ZA LIKED SONGS */}
      {isLikedSongs && (
        <p 
          className="cyan-text-glow section-title" 
          style={{ fontSize: "40px", marginLeft: "20px", marginBottom: "20px", marginTop: "15px" }}
        >
          {t("Liked Songs").toUpperCase()}
        </p>
      )}

      {/* {isPlaylist && (
        <button
          className="glass-button"
          onClick={() => sendcopyPlaylist(id, user.id)}
        >
          {t("Copy")}
        </button>
      )} */}

      {isEditable && (
        <div
          style={{
            display: "flex",
            gap: "10px",
            marginTop: "15px",
            marginBottom: "15px",
          }}
        >
          {isPlaylist && (
            <button className="glass-button" onClick={toggleEdit}>
              {editMode ? t("Cancel") : <Pencil size={18} />}
            </button>
          )}

          <button
            className="glass-button"
            style={{ color: "#ff4d4d" }}
            onClick={handleOwnerDelete}
          >
            {t("Delete")} {type === "playlist" ? "Playlist" : "Album"}
          </button>

          {editMode && (
            <button className="glass-button" onClick={handleSave}>
              {t("Save changes")}
            </button>
          )}
        </div>
      )}

      <DndContext
        onDragEnd={handleDragEnd}
        modifiers={[restrictToVerticalAxis, restrictToParentElement]}
        collisionDetection={closestCorners}
      >
        <SongList
          songs={uiSongs} 
          editMode={editMode}
          onDelete={isEditable && isPlaylist ? handleDeleteSong : null}
        />
      </DndContext>
    </div>
  );
};

export default CatalogPage;