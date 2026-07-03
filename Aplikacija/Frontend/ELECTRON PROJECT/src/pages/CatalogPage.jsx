import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { DndContext, closestCorners } from "@dnd-kit/core";
import { restrictToVerticalAxis, restrictToParentElement } from "@dnd-kit/modifiers";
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

const CatalogPage = () => {
  const { type, id, ownerId } = useParams();
  const user = useStore((s) => s.user);

  // UI state
  const [uiSongs, setUiSongs] = useState([]);
  const [data, setData] = useState({ header: null, songs: [] });
  const [editMode, setEditMode] = useState(false);
  const [deletedSongs, setDeletedSongs] = useState([]);
  const [coverFile, setCoverFile] = useState(null);
  const [headerDraft, setHeaderDraft] = useState(null);

  const isPlaylist = type === "playlist";
  const isAlbum = type === "album";
  const isLikedSongs = type === "liked-songs";
  const isEditable = isPlaylist && user?.id == ownerId;
  const isStandard = user?.typeOfUser === "standard";

  // LOAD
  useEffect(() => {
    const load = async () => {
      try {
        if (isPlaylist) {
          const res = await fetchPlaylistDetails(id, ownerId);
          const mapped = {
            header: res.header,
            songs: res.songs.map((s) => ({ id: s.id, name: s.songName, artist: s.ownerName, pictureLocation: s.pictureLocation })),
          };
          setData(mapped);
          setUiSongs(mapped.songs);
        } 
        else if (isAlbum) {
          const res = await fetchAlbumDetails(id);
          const mapped = {
            albumInfo: res.albumInfo,
            songs: res.songs.map((s) => ({ id: s.id, name: s.name, artist: res.albumInfo.ownerName, pictureLocation: res.albumInfo.pictureLocation })),
          };
          setData(mapped);
          setUiSongs(mapped.songs);
        }
        else if (isLikedSongs) {
          const songs = await getAllLikedSongs();
          const songsArray = songs ? Object.values(songs) : []; // Osiguranje da ne pukne ako nema podataka
          const mapped = {
            header: { name: "Liked Songs", ownerName: user?.username || "You" },
            songs: songsArray.map((s) => ({ id: s.id, name: s.name, artist: s.artist, pictureLocation: s.pictureLocation })),
          };
          setData(mapped);
          setUiSongs(mapped.songs);
        }
      } catch (error) {
        console.error("Greška pri učitavanju podataka (možda API nije vratio JSON):", error);
      }
    };
    load();
  }, [type, id, ownerId, isLikedSongs, user]);

  // HANDLERS
  const handleDragEnd = ({ active, over }) => {
    if (!over || active.id === over.id) return;
    setUiSongs((prev) => arrayMove(prev, prev.findIndex((s) => s.id === active.id), prev.findIndex((s) => s.id === over.id)));
  };

  const handleDeleteSong = (songId) => {
    setDeletedSongs((prev) => [...prev, songId]);
    setUiSongs((prev) => prev.filter((s) => s.id !== songId));
  };

  const toggleEdit = () => {
    setEditMode(!editMode);
    if (!editMode) setHeaderDraft(structuredClone(data.header));
  };

  const handleSave = async () => {
    if (isPlaylist) {
      if (headerDraft) await sendUpdatePlaylistHeader(id, headerDraft.name, headerDraft.visibility);
      if (coverFile) await sendUpdatePlaylistCover(id, coverFile);
      if (deletedSongs.length > 0) await sendRemoveSongInPlaylist(id, deletedSongs);
      
      const finalOrder = uiSongs.filter((s) => !deletedSongs.includes(s.id)).map((s, index) => ({ songid: s.id, ordersong: index }));
      await sendUpdatePlaylistOrder(id, finalOrder);
      setEditMode(false);
    }
  };

  return (
    <div>
      {/* HEADER */}
      {!isLikedSongs && (
        <MediaHeader
          item={editMode ? headerDraft : (data.header || data.albumInfo)}
          type={type}
          editMode={editMode}
          setHeaderDraft={setHeaderDraft}
          setCoverFile={setCoverFile}
          isStandard={isStandard}
        />
      )}

      {/* AKCIONI DUGMIĆI */}
      {isEditable && (
        <>
          <button className="glass-button" onClick={toggleEdit}><Pencil /></button>
          <button className="glass-button" onClick={() => sendDeletePlaylist(id)}>Delete</button>
          <button className="glass-button" onClick={() => sendcopyPlaylist(id, user.id)}>Copy</button>
          {editMode && <button className="glass-button" onClick={handleSave}>Save changes</button>}
        </>
      )}

      {/* SONG LIST */}
      <DndContext onDragEnd={handleDragEnd} modifiers={[restrictToVerticalAxis, restrictToParentElement]} collisionDetection={closestCorners}>
        <SongList
          songs={uiSongs}
          editMode={editMode}
          onDelete={isEditable ? handleDeleteSong : null} 
        />
      </DndContext>
    </div>
  );
};

export default CatalogPage;