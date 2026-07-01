import { musicRepository } from "../../repositories/musicRepository";
import React, { useState } from "react";
import useAlbumForm from "../../hooks/useAlbumForm";
import useStore from "../../store/store";
import { useNavigate } from "react-router-dom";

import chunkArray from "../../utils/chunkArray";
import { uploadAlbum } from "../../api/uploadAlbum";
import { uploadSongs } from "../../api/uploadSongs";
import { apiFetch } from "../../api/apiClient";

export default function AlbumForm() {
  const token = useStore((s) => s.accessToken);
  const user = useStore((s) => s.user);
  const setCurrentAlbum = useStore((s) => s.setCurrentAlbum);
const setAlbums = useStore((s) => s.setAlbums);
  const navigate = useNavigate();

  const [step, setStep] = useState(1);
  const [albumId, setAlbumId] = useState(null);
  const [albumData, setAlbumData] = useState({
    name: "",
    genre: "Pop"
  })
  const defaultCover = `https://192.168.1.30:3000/pictures/1.jpeg`;

  const {
    fileInputRef,
    cover,
    coverFile,
    songs,
    setSongs,
    onSongsChange,
    handleCoverClick,
    onCoverChange,
    updateSong,
  } = useAlbumForm();

  // -----------------------------
  // CREATE ALBUM
  // -----------------------------
  const handleCreateAlbum = async (e) => {
    e.preventDefault();

    const albumName = e.target.albumName.value;
    const selectedGenre = e.target.genres.value;

    if (!coverFile) {
      alert("Please select a cover image");
      return;
    }

    if (!albumName) {
      alert("Please enter an album name");
      return;
    }

    setAlbumData({
      name: albumName,
      genre: selectedGenre
    })
    setStep(2);
  };

  // -----------------------------
  // UPLOAD SONGS
  // -----------------------------
const handleUploadAlbum = async (e) => {
  e.preventDefault();
  console.log("publish clicked")
  if (songs.length === 0) {
  alert("Add at least one song");
  return;
}

  const albumForm = new FormData();

  albumForm.append("name", albumData.name);
  albumForm.append("picture", coverFile);

  const albumResult = await uploadAlbum(albumForm);

    if (albumResult.status !== 201) {
    alert("Album create failed");
    return;
  }

  const albumId = albumResult.data.albumId;
  setAlbumId(albumId);
  const songForm = new FormData();

  songs.forEach(song => {
    songForm.append("songs", song.file);
    songForm.append("names", song.name);
    songForm.append("genre", albumData.genre);
  });

  const songResult = await uploadSongs(
    albumId,
    songForm
  );

  console.log("ALBUM RESULT:", albumResult);
  console.log("SONG RESULT:", songResult);

  if (!songResult.ok) {
  console.log("FAILED:", songResult.status, songResult.data);
}

  if (songResult.status !== 201) {
    alert("Song upload failed");
    return;
  }
  alert("Album upload complete");

};

const handlePublishAlbum = async () => {
  //e.preventDefault();
const res = await apiFetch(`https://192.168.1.30:3000/album/publish/${albumId}`,    {
      method: "PUT",
      credentials: "include"
    }); //put metoda
console.log("res je: ", albumId);
  alert("Album publish complete");

};

  // -----------------------------
  // UI
  // -----------------------------
  return (
    <div>
      {/* STEP 1 */}
      {step === 1 && (
        <form onSubmit={handleCreateAlbum}>
          <button className="glass-button" type="button" onClick={handleCoverClick}>
            <img src={cover || defaultCover} alt="cover" />
          </button>

          <input
            type="file"
            ref={fileInputRef}
            onChange={onCoverChange}
            hidden
            accept="image/*"
          />

          <input
            type="text"
            name="albumName"
            placeholder="Album name"
          />

          <span>{user?.name}</span>

          <select
            name="genres"
            value={albumData.genre}
            onChange={(e) =>
              setAlbumData(prev => ({
                ...prev,
                genre: e.target.value
              }))
            }
          >
            <option value="Pop">Pop</option>
            <option value="Rock">Rock</option>
            <option value="Hip-Hop">Hip-Hop</option>
            <option value="Jazz">Jazz</option>
            <option value="Electronic">Electronic</option>
            <option value="Folk">Folk</option>
            <option value="Country">Country</option>
            <option value="Classical">Classical</option>
            <option value="Metal">Metal</option>
            <option value="R&B">R&B</option>
            <option value="Disco">Disco</option>
            <option value="Latin">Latin</option>
            <option value="Other">Other</option>
          </select>

          <button className="glass-button" type="submit">Next</button>

          <button className="glass-button" type="button" onClick={() => navigate(-1)}>
            Back
          </button>
        </form>
      )}

      {/* STEP 2 */}
      {step === 2 && (
        <form onSubmit={(e) => handleUploadAlbum(e)}>
          <h2>Add Songs</h2>

          <p>Selected songs: {songs.length}/10</p>
          <p>Supported formats: MP3, WAV</p>
          <p>Maximum 10 songs</p>
          <p>Maximum file size: 100 MB per song</p>

          <input
            type="file"
            multiple
            accept=".mp3,.wav,audio/mpeg,audio/wav"
            onChange={onSongsChange}
          />

          {songs.length === 0 && <p>No songs selected</p>}

          {songs.map((song) => (
            <div
              key={song.id}
              style={{
                display: "flex",
                gap: "10px",
                alignItems: "center",
                marginBottom: "10px",
              }}
            >
              <img
                src={song.cover || defaultCover}
                alt="cover"
                width={50}
                height={50}
              />

              <input
                value={song.name}
                onChange={(e) =>
                  updateSong(song.id, "name", e.target.value)
                }
                placeholder="Song name"
              />

              <input
                value={song.artist}
                onChange={(e) =>
                  updateSong(song.id, "artist", e.target.value)
                }
                placeholder="Artist"
              />

              <span>
                {song.file
                  ? `${(song.file.size / 1024 / 1024).toFixed(2)} MB`
                  : ""}
              </span>

              <button className="glass-button"
                type="button"
                onClick={() =>
                  setSongs((prev) =>
                    prev.filter((s) => s.id !== song.id)
                  )
                }
              >
                Remove
              </button>
              <button className="glass-button" onClick={() => handleAddLyrics(song.id)}>
              Add lyrics (Optional)
                </button>
            </div>
          ))}

          <button className="glass-button" type="submit">Publish Album</button>

          <button className="glass-button"
            type="button"
            onClick={() => setStep(1)}
          >
            Back
          </button>
          <button className="glass-button"
            type="button"
            onClick={() => navigate("/player")}
          >
            Back to main page
          </button>
                    <button className="glass-button"
            type="button"
            onClick={handlePublishAlbum}
          >
            Finally Publish Album
          </button>
        </form>
      )}
    </div>
  );
}