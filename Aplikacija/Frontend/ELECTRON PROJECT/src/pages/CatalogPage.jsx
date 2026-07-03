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

// ISPRAVLJEN UVOZ: Uvozi se deleteArtistAlbum jer deleteAlbum ne postoji u albumApi
import { deleteArtistAlbum } from "../api/albumApi";

const CatalogPage = () => {
  const { type, id, ownerId } = useParams();
  const user = useStore((s) => s.user);
  const navigate = useNavigate();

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

  // Provera tipa korisnika
  const isStandard = user?.typeOfUser === "standard";
  // Čista i striktna provera za admina
  const isAdmin =
    user?.typeOfUser === "administrator" || user?.typeOfUser === "admin";

  // Korisnik (ili Artist) može da menja/briše samo ako je lično vlasnik (id se poklapa sa ownerId sa bekenda)
  const isEditable = (isPlaylist || isAlbum) && user?.id == ownerId;

  // LOAD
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
                artist: s.ownerName,
                artistId: s.userId || s.ownerId || s.artistId,
                ownerId: s.artistId || s.userId || s.userId,
                userId: s.artistId || s.userId || s.ownerId,

                pictureLocation: s.pictureLocation,
              };
            }),
          };
          
          setData(mapped);
          setUiSongs(mapped.songs);
        } else if (isAlbum) {
  const res = await fetchAlbumDetails(id);
  const ownerId = res.albumInfo.ownerId; // Izvukli smo ID jednom ovde

  const mapped = {
    albumInfo: res.albumInfo,
    songs: res.songs.map((s) => ({
      ...s, // Uzima sva postojeća polja iz pesme (id, name, itd.)
      artist: res.albumInfo.ownerName,
      artistId: ownerId,
      ownerId: ownerId, // Ovde ga ubacuješ u svaku pesmu
      pictureLocation: res.albumInfo.pictureLocation,
    })),
  };
  setData(mapped);
  setUiSongs(mapped.songs);
} else if (isLikedSongs) {
          const songs = await getAllLikedSongs();
          const songsArray = songs ? Object.values(songs) : [];
          const mapped = {
            header: { name: "Liked Songs", ownerName: user?.username || "You" },
            songs: songsArray.map((s) => ({
              id: s.id,
              name: s.name,
              artist: s.artist,
              pictureLocation: s.pictureLocation,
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

  (data);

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
    setEditMode(!editMode);
    if (!editMode)
      setHeaderDraft(structuredClone(data.header || data.albumInfo));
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

      const finalOrder = uiSongs
        .filter((s) => !deletedSongs.includes(s.id))
        .map((s, index) => ({ songid: s.id, ordersong: index }));
      await sendUpdatePlaylistOrder(id, finalOrder);
      setEditMode(false);
    }
  };


  // Funkcija za obično brisanje (od strane vlasnika)
  const handleOwnerDelete = async () => {
    const confirmDelete = window.confirm(
      `Are you sure you want to delete this ${type}?`,
    );
    if (!confirmDelete) return;

    try {
      if (isPlaylist) {
        await sendDeletePlaylist(id);
      } else if (isAlbum) {
        // POZIV ISPRAVLJENE FUNKCIJE:
        await deleteArtistAlbum(id);
      }
      navigate(-1);
    } catch (err) {
      console.error("Failed to delete:", err);
    }
  };

  return (
    <div>
      {/* HEADER */}
      {!isLikedSongs && (
        <MediaHeader
          item={editMode ? headerDraft : data.header || data.albumInfo}
          type={type}
          editMode={editMode}
          setHeaderDraft={setHeaderDraft}
          setCoverFile={setCoverFile}
          isStandard={isStandard}
          isAdmin={isAdmin} // Prosleđujemo sigurno stanje za admin kontrole
          songs={data?.songs}
        />
      )}

      {/* REGULARNI KORISNIČKI/ARTIST DUGMIĆI (PRIKAZUJU SE SAMO VLASNIKU) */}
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
              <Pencil size={18} />
            </button>
          )}

          {/* Obično brisanje za vlasnike, potpuno odvojeno od admin panela */}
          <button
            className="glass-button"
            style={{ color: "#ff4d4d" }}
            onClick={handleOwnerDelete}
          >
            Delete {type === "playlist" ? "Playlist" : "Album"}
          </button>

          {isPlaylist && (
            <button
              className="glass-button"
              onClick={() => sendcopyPlaylist(id, user.id)}
            >
              Copy
            </button>
          )}
          {editMode && (
            <button className="glass-button" onClick={handleSave}>
              Save changes
            </button>
          )}
        </div>
      )}

      {/* SONG LIST */}
      <DndContext
        onDragEnd={handleDragEnd}
        modifiers={[restrictToVerticalAxis, restrictToParentElement]}
        collisionDetection={closestCorners}
      >
        <SongList
          songs={data?.songs}
          editMode={editMode}
          onDelete={isEditable && isPlaylist ? handleDeleteSong : null}
        />
      </DndContext>
    </div>
  );
};

export default CatalogPage;
