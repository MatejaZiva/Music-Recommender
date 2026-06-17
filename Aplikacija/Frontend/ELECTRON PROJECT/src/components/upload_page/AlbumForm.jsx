import { musicRepository } from "../../repositories/musicRepository";
import React, { useState } from "react";
import useAlbumForm from "../../hooks/useAlbumForm";
import useStore from "../../store/store";
import { useNavigate } from "react-router-dom";

import chunkArray from "../../utils/chunkArray";
import { uploadAlbum } from "../../api/uploadAlbum";
import { uploadSongs } from "../../api/uploadSongs";

export default function AlbumForm() {
  const token = useStore((s) => s.accessToken);
  const user = useStore((s) => s.user);
  const setCurrentAlbum = useStore((s) => s.setCurrentAlbum);
const setAlbums = useStore((s) => s.setAlbums);
  const navigate = useNavigate();

  const [step, setStep] = useState(1);
  const [albumId, setAlbumId] = useState(null);
  const [genre, setGenre] = useState("Pop");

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
  // LOCAL SONGS (mock repository)
  // -----------------------------
  
const handleLocalSongs = (chunk) => {
  console.log("albumId", albumId);
  if (!albumId) return;

  const mapped = chunk.map((song) => ({
    id: crypto.randomUUID(),
    name: song.name,
    artist: song.artist,
    file: song.file,
    url: URL.createObjectURL(song.file),
  }));

  console.log("mapped songs:", mapped);

  const updatedAlbum = musicRepository.addSongsToAlbum(albumId, mapped);

  console.log("updated album:", updatedAlbum);
  console.log("all albums:", musicRepository.getAlbums());
  setCurrentAlbum(
  musicRepository.getAlbumById(albumId)
);
};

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

    if (!selectedGenre) {
      alert(PLEASE_SELECT_A_GENRE);
      return;
    }

    if (!albumName) {
      alert("Please enter an album name");
      return;
    }

    const formData = new FormData();
    formData.append("name", albumName);
    formData.append("artist", user?.[0]?.name);
    formData.append("picture", coverFile);
    formData.append("genre", selectedGenre);

    console.log("CREATE ALBUM PAYLOAD:", {
      name: albumName,
      artist: user?.[0]?.name,
      coverFile,
      genre: selectedGenre,
    });

    const result = await uploadAlbum(formData);

    if (result.status !== 201) {
      alert("Album create failed");
      return;
    }

    const localAlbum = musicRepository.addAlbum({
      id: result.data.albumId,
      name: albumName,
      artist: user?.name,
      cover: URL.createObjectURL(coverFile),
      genre: selectedGenre,
      songs: [],
    });

    setAlbumId(result.data.albumId);
    setStep(2);
  };

  // -----------------------------
  // UPLOAD SONGS
  // -----------------------------
const handleUploadSongs = async (e) => {
  e.preventDefault();

  const chunks = chunkArray(songs, 10);

  for (const chunk of chunks) {
    handleLocalSongs(chunk);

    const formData = new FormData();

    chunk.forEach((song) => {
      formData.append("songs", song.file);
      formData.append("names", song.name);
      formData.append("genre", genre);
    });

    try {
      const result = await uploadSongs(albumId, formData);

      if (result.status === 401) {
        alert("Not authorized");
        return;
      }

      if (result.status !== 201) {
        console.log(
          "Backend upload failed, using local repository"
        );
      }

    } catch (err) {
      console.log(
        "Backend not available, using local repository"
      );
    }
  }

  console.log(
    "Albums after upload:",
    musicRepository.getAlbums()
  );

  navigate("/player");
};

  // -----------------------------
  // UI
  // -----------------------------
  return (
    <div>
      {/* STEP 1 */}
      {step === 1 && (
        <form onSubmit={handleCreateAlbum}>
          <button type="button" onClick={handleCoverClick}>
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
            value={genre}
            onChange={(e) => setGenre(e.target.value)}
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

          <button type="submit">Next</button>

          <button type="button" onClick={() => navigate(-1)}>
            Back
          </button>
        </form>
      )}

      {/* STEP 2 */}
      {step === 2 && (
        <form onSubmit={handleUploadSongs}>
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

              <button
                type="button"
                onClick={() =>
                  setSongs((prev) =>
                    prev.filter((s) => s.id !== song.id)
                  )
                }
              >
                Remove
              </button>
            </div>
          ))}

          <button type="submit">Upload album</button>

          <button
            type="button"
            onClick={() => setStep(1)}
          >
            Back
          </button>
        </form>
      )}
    </div>
  );
}