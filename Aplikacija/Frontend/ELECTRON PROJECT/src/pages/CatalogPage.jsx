import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { DndContext, closestCorners } from "@dnd-kit/core";
import {
  restrictToVerticalAxis,
  restrictToParentElement,
} from "@dnd-kit/modifiers";
import { arrayMove } from "@dnd-kit/sortable";

import MediaHeader from "../components/reusable/MediaHeader";
import SongList from "../components/SongList";
import useStore from "../store/store";
import { Pencil } from "lucide-react";
import temporararyAlbumCover from "../assets/prodigy-fat_of_the_land.jpg";
import { fetchAlbumDetails } from "../api/fetchInfo/fetchAlbumDetails";
import { fetchPlaylistDetails } from "../api/fetchInfo/fetchPlaylistDetails";
import { sendUpdatePlaylistCover } from "../api/sendInfo/playlist/sendUpdatePlaylistCover";
import { sendUpdatePlaylistHeader } from "../api/sendInfo/playlist/sendUpdatePlaylistHeader";
import { sendUpdatePlaylistOrder } from "../api/sendInfo/playlist/sendUpdatePlaylistOrder";
import { sendRemoveSongInPlaylist } from "../api/sendInfo/playlist/sendRemoveSongInPlaylist";
import { sendcopyPlaylist } from "../api/sendInfo/playlist/sendCopyPlaylist";
import { sendDeletePlaylist } from "../api/sendInfo/playlist/sendDeletePlaylist";

const CatalogPage = ({ owner_id }) => {
  const { type, id, ownerId } = useParams();
  const user = useStore((s) => s.user);

  // UI state (ONLY what user sees / manipulates)
  const [uiSongs, setUiSongs] = useState([]);

  // BASE STATE (true original backend order)
  const [baseOrder, setBaseOrder] = useState([]);

  const [data, setData] = useState({ header: null, songs: [] });

  const [editMode, setEditMode] = useState(false);

  const [deletedSongs, setDeletedSongs] = useState([]);
  const [coverFile, setCoverFile] = useState(null);
  const [headerDraft, setHeaderDraft] = useState(null);

  const isEditable = type === "playlist" && user?.id == ownerId;

  // LOAD
  useEffect(() => {
    const load = async () => {
      if (type === "playlist") {
        let res = await fetchPlaylistDetails(id, ownerId); //pogledaj ovo idk

        const data = {
          header: res.header,
          songs: res.songs.map((song) => ({
            id: song.id,
            name: song.songName,
            artist: song.ownerName,
            pictureLocation: song.pictureLocation,
          })),
        };

        setData(data);

        setUiSongs(data.songs);

        // 🔥 baseOrder = original immutable order
        setBaseOrder(data.songs.map((s) => s.id));
      }
      if (type === "album") {
        let res = await fetchAlbumDetails(id);

        const data = {
          albumInfo: res.albumInfo,
          songs: res.songs.map((song) => ({
            id: song.id,
            name: song.name,
            artist: res.albumInfo.ownerName, //!! ovo obavezno promeni
            pictureLocation: res.albumInfo.pictureLocation, //!! ovo obavezno
          })),
        };
        
        setData(data);
      }
    };
    
    load();
  }, [type, id]);
  
  const handleCopyPlaylist = async () => {
    sendcopyPlaylist(id, user.id);
  };

  const handleDeletePlaylist = async () => {
    sendDeletePlaylist(id);
  };

  const myPlaylist = type === "playlist" && user?.id === data.header?.ownerId;
  console.log("yogurt", myPlaylist);
  // ENTER EDIT MODE
  const toggleEdit = () => {
    setEditMode((prev) => {
      const next = !prev;

      if (!next) {
        setDeletedSongs([]);
        setCoverFile(null);
      } else {
        setHeaderDraft(structuredClone(data.header));
      }

      return next;
    });
  };

  // DRAG (ONLY UI, NO DELETE AWARENESS)
  const handleDragEnd = ({ active, over }) => {
    if (!over || active.id === over.id) return;

    setUiSongs((prev) => {
      const oldIndex = prev.findIndex((s) => s.id === active.id);
      const newIndex = prev.findIndex((s) => s.id === over.id);
      return arrayMove(prev, oldIndex, newIndex);
    });
  };

  // DELETE (ONLY ID TRACKING + UI REMOVE)
  const handleDeleteSong = (songId) => {
    setDeletedSongs((prev) => [...prev, songId]);

    setUiSongs((prev) => prev.filter((s) => s.id !== songId));
  };

  const isAlbum = type === "album";
  const isPlaylist = type === "playlist";
  const isArtist = user?.typeOfUser === "artist";
  const isStandard = user?.typeOfUser === "standard";
  console.log("🚀 ~ CatalogPage ~ isStandard:", isStandard);
  console.log("🚀 ~ CatalogPage ~ isArtist:", isArtist);
  // SAVE
  const handleSave = async () => {
    try {
      console.log("🔥 SAVE START");

      // HEADER
      if (headerDraft) {
        try {
          await sendUpdatePlaylistHeader(
            id,
            headerDraft.name,
            headerDraft.visibility,
          );
        } catch (e) {
          console.error("HEADER FAILED BUT CONTINUING", e);
        }
      }
      // COVER
      if (coverFile) {
        await sendUpdatePlaylistCover(id, coverFile);
      }

      // 🔴 DELETE (ID ONLY)
      for (const songId of deletedSongs) {
        await sendRemoveSongInPlaylist(id, songId);
      }

      // 🟢 ORDER (BASED ONLY ON UI STATE)
      const finalOrder = uiSongs
        .filter((s) => !deletedSongs.includes(s.id))
        .map((s, index) => ({
          songid: s.id,
          ordersong: index,
        }));

      await sendUpdatePlaylistOrder(id, finalOrder);

      console.log("✔ SAVE DONE");

      setEditMode(false);
      setDeletedSongs([]);
      setCoverFile(null);
    } catch (err) {
      console.error("❌ SAVE ERROR:", err);
    }
  };

    let songData;
    songData = data.songs.map((s) => ({
      ...s,
      albumId: id,
    }));


  if (!isEditable) {
    return (
      <div>
        {isAlbum && (
          <MediaHeader 
          item={data.albumInfo} 
          type={type} 
          editMode={false}
          isStandard={isStandard}
          isLiked={data.albumInfo?.albumLiked}
           />
        )}
        {isPlaylist && (
          <MediaHeader 
          item={data.header} 
          type={type} 
          editMode={false}
          isStandard={isStandard}
           />
        )}
        <SongList songs={songData} editMode={false} />
      </div>
    );
  }

  return (
    <>
        


      <div>
        <MediaHeader
          item={headerDraft || data.header}
          type={type}
          editMode={editMode}
          setHeaderDraft={setHeaderDraft}
          setCoverFile={setCoverFile}
          isStandard={isStandard}
          isArtist={isArtist}
          />

          <button className="glass-button" onClick={toggleEdit}>
            <Pencil />
          </button>
          <button className="glass-button" onClick={handleDeletePlaylist}>
            Delete
          </button>
        

      <button className="glass-button" onClick={handleCopyPlaylist}>
        Copy
      </button>
      {editMode && (
        <button className="glass-button" onClick={handleSave}>
          Save your changes
        </button>
      )}
        <DndContext
          onDragEnd={handleDragEnd}
          modifiers={[restrictToVerticalAxis, restrictToParentElement]}
          collisionDetection={closestCorners}
        >
          <SongList
            songs={uiSongs}
            editMode={editMode}
            onDelete={handleDeleteSong}
          />
        </DndContext>
      </div>
    </>
  );
};

export default CatalogPage;
