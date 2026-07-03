import { musicRepository } from "../../repositories/musicRepository";
import React, { useState } from "react";
import useAlbumForm from "../../hooks/useAlbumForm";
import useStore from "../../store/store";
import { useNavigate } from "react-router-dom";
import * as Select from "@radix-ui/react-select";
import chunkArray from "../../utils/chunkArray";
import { uploadAlbum } from "../../api/uploadAlbum";
import { uploadSongs } from "../../api/uploadSongs";
import { apiFetch } from "../../api/apiClient";
import { ImagePlus } from "lucide-react";

export default function AlbumForm() {
  const token = useStore((s) => s.accessToken);
  const user = useStore((s) => s.user);
  const setCurrentAlbum = useStore((s) => s.setCurrentAlbum);
  const setAlbums = useStore((s) => s.setAlbums);
  const navigate = useNavigate();

  const [step, setStep] = useState(1);
  const [albumId, setAlbumId] = useState(null);
  const [errorMessage, setErrorMessage] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [albumData, setAlbumData] = useState({
    name: "",
    genre: "Pop",
  });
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

  // Funkcija za čitanje tekstualnog fajla i upisivanje u state pesme
  const handleLyricsChange = (e, songId) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const textContent = event.target.result;
      updateSong(songId, "lyrics", textContent);
    };
    reader.readAsText(file);
  };

  // -----------------------------
  // CREATE ALBUM - STEP 1
  // -----------------------------
  const handleCreateAlbum = async (e) => {
    e.preventDefault();
    setErrorMessage(""); // Resetuj poruku pre validacije

    if (!albumData.name) {
      setErrorMessage("Please enter a album name.");
      return;
    }
        if (albumData.name.length < 3 ) {
      setErrorMessage("Please enter a valid album name (>2 characters)");
      return;
    }

    if (!coverFile) {
      setErrorMessage("Please select a cover image.");
      return;
    }

    setStep(2);
  };

  // -----------------------------
  // OKIDANJE MODALA PRE PUBLISH-A
  // -----------------------------
  const triggerPublishConfirmation = (e) => {
    e.preventDefault();
    setErrorMessage(""); // Resetuj prethodne greške

    if (songs.length === 0) {
      setErrorMessage("Add at least one song before publishing.");
      return;
    }

    // Otvori custom glassmorphic modal sa upozorenjem
    setIsModalOpen(true);
  };

  // -----------------------------
  // UNIFICIRANI WORKFLOW ZA SLANJE I PUBLISH
  // -----------------------------
  const handleExecutePublishWorkflow = async () => {
    setIsModalOpen(false);
    setIsSubmitting(true);
    setErrorMessage("");

    try {
      // 1. Kreiranje i upload samog albuma
      const albumForm = new FormData();
      albumForm.append("name", albumData.name);
      albumForm.append("picture", coverFile);

      const albumResult = await uploadAlbum(albumForm);

      if (!albumResult || albumResult.status !== 201) {
        setErrorMessage(
          "Album creation failed. Please check your network or try again.",
        );
        setIsSubmitting(false);
        return;
      }

      const generatedAlbumId = albumResult.data.albumId;
      setAlbumId(generatedAlbumId);

      // 2. Kreiranje i upload svih pesama vezanih za taj album
      const songForm = new FormData();
      if (songs.length === 1) {
        songForm.append("songs", songs[0].file);
        songForm.append("name", songs[0].name);
        songForm.append("genre", albumData.genre);
        songForm.append("lyrics", songs[0].lyrics || "");
      } else {
        songs.forEach((song) => {
          songForm.append("songs", song.file);
          songForm.append("names", song.name);
          songForm.append("genre", albumData.genre);
          songForm.append("lyrics", song.lyrics || "");
        });
      }

      const songResult = await uploadSongs(generatedAlbumId, songForm);

      if (!songResult || songResult.status !== 201) {
        console.log("FAILED:", songResult?.status, songResult?.data);
        setErrorMessage(`Server error, please try again later`);
        setIsSubmitting(false);
        return;
      }

      // 3. Finalni korak - automatski Publish API poziv na backendu
      const res = await apiFetch(
        `https://192.168.1.30:3000/album/publish/${generatedAlbumId}`,
        {
          method: "PUT",
          credentials: "include",
        },
      );

      // Nema alerta, samo direktan render nazad na glavnu stranu plejera
      navigate("/player");
    } catch (error) {
      console.error(error);
      setErrorMessage(
        "Server error or network breakdown occurred. Please try again later.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  // Helper da očistimo greške kad šetamo napred-nazad kroz korake
  const handleGoBackToStepOne = () => {
    setErrorMessage("");
    setStep(1);
  };

  // -----------------------------
  // UI
  // -----------------------------
  return (
    <div style={{ position: "relative" }}>
      {/* CUSTOM GLASSMORPHIC MODAL */}
      {isModalOpen && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            backgroundColor: "rgba(0, 0, 0, 0.45)",
            backdropFilter: "blur(8px)",
            WebkitBackdropFilter: "blur(8px)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 99999,
          }}
        >
          <div
            style={{
              padding: "30px",
              maxWidth: "450px",
              width: "90%",
              textAlign: "center",
              display: "flex",
              flexDirection: "col",
              gap: "20px",
              background: "rgba(24, 20, 83, 0.85)",
              backdropFilter: "blur(25px)",
              WebkitBackdropFilter: "blur(25px)",
              borderRadius: "50px",
              border: "1px solid rgba(255, 255, 255, 0.15)",
              boxShadow:
                "0 20px 60px rgba(0, 0, 0, 0.55), inset 0 1px 0 rgba(255, 255, 255, 0.15)",
            }}
          >
            <h3 style={{ color: "white", margin: 0, fontSize: "1.4rem" }}>
              Publish Album
            </h3>
            <p
              style={{
                color: "rgba(255, 255, 255, 0.8)",
                fontSize: "1rem",
                lineHeight: "1.5",
              }}
            >
              Are you sure you want to proceed? Once published, you will{" "}
              <strong>not be able to edit</strong> any details or tracks
              anymore. You can only completely delete the album.
            </p>
            <div
              style={{
                display: "flex",
                gap: "12px",
                justifyContent: "center",
                marginTop: "10px",
              }}
            >
              <button
                className="glass-button"
                style={{
                  height: "40px",
                  borderRadius: "999px",
                  padding: "0 20px",
                  cursor: "pointer",
                }}
                onClick={handleExecutePublishWorkflow}
              >
                Yes, Publish
              </button>
              <button
                className="glass-button"
                style={{
                  height: "40px",
                  borderRadius: "999px",
                  padding: "0 20px",
                  cursor: "pointer",
                  background: "rgba(255,255,255,0.05)",
                }}
                onClick={() => setIsModalOpen(false)}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* STEP 1 */}
      {step === 1 && (
        <form onSubmit={handleCreateAlbum}>
          <div className="flex-col" style={{ gap: 12 }}>
            <h1>Upload Album</h1>
            <h2>Step 1</h2>
            <div className="flex-row-center" style={{ gap: 12 }}>
              <label htmlFor="albumName">Enter the album name:</label>
              <input
                type="text"
                name="albumName"
                id="albumName"
                placeholder="Album name..."
                value={albumData.name}
                onChange={(e) =>
                  setAlbumData((prev) => ({
                    ...prev,
                    name: e.target.value,
                  }))
                }
              />
            </div>
            <div className="flex-row-center" style={{ gap: 12 }}>
              <label>Upload album cover:</label>
              <div className="cover-upload" onClick={handleCoverClick}>
                {cover ? (
                  <img src={cover} alt="cover" className="cover-preview" />
                ) : (
                  <div className="cover-placeholder" />
                )}
              </div>
            </div>

            <input
              type="file"
              ref={fileInputRef}
              onChange={onCoverChange}
              hidden
              accept="image/*"
            />

            <div className="flex-row-center" style={{ gap: 12 }}>
              <label>Choose a genre: </label>
              <select
                name="genres"
                value={albumData.genre}
                onChange={(e) =>
                  setAlbumData((prev) => ({
                    ...prev,
                    genre: e.target.value,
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
            </div>

            {/* ERROR DISPLAY AREA - STEP 1 */}
            {errorMessage && (
              <div
                style={{
                  color: "#ff4a5a",
                  padding: "5px",
                  marginTop: "5px",
                }}
              >
                {errorMessage}
              </div>
            )}

            <div
              className="flex-row-center"
              style={{ gap: 12, marginTop: "10px" }}
            >
              <button className="glass-button" type="submit">
                Next
              </button>

              <button
                className="glass-button"
                type="button"
                onClick={() => navigate(-1)}
              >
                Back
              </button>
            </div>
          </div>
        </form>
      )}

      {/* STEP 2 */}
      {step === 2 && (
        <form onSubmit={triggerPublishConfirmation}>
          <div>
            <h2>Add Songs</h2>

            <p>Selected songs:</p>
            <input
              type="file"
              multiple
              accept=".mp3,.wav,audio/mpeg,audio/wav"
              onChange={onSongsChange}
              disabled={isSubmitting}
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
                  style={{ borderRadius: "15%" }}
                />

                <input
                  value={song.name}
                  onChange={(e) => updateSong(song.id, "name", e.target.value)}
                  placeholder="Song name"
                  disabled={isSubmitting}
                />

                <span>
                  {song.file
                    ? `${(song.file.size / 1024 / 1024).toFixed(2)} MB`
                    : ""}
                </span>

                <button
                  className="glass-button"
                  type="button"
                  disabled={isSubmitting}
                  onClick={() =>
                    setSongs((prev) => prev.filter((s) => s.id !== song.id))
                  }
                >
                  Remove
                </button>

                <input
                  type="file"
                  id={`lyrics-input-${song.id}`}
                  accept=".txt"
                  style={{ display: "none" }}
                  onChange={(e) => handleLyricsChange(e, song.id)}
                />

                <button
                  className="glass-button"
                  type="button"
                  disabled={isSubmitting}
                  onClick={() =>
                    document.getElementById(`lyrics-input-${song.id}`).click()
                  }
                >
                  {song.lyrics ? "Lyrics Added ✓" : "Add lyrics (Optional)"}
                </button>
              </div>
            ))}

            {/* ERROR DISPLAY AREA - STEP 2 */}
            {errorMessage && (
              <div
                style={{
                  color: "#ff4a5a",
                  padding: "10px",
                  marginTop: "10px",
                }}
              >
                {errorMessage}
              </div>
            )}

            <div
              className="flex-row-center"
              style={{ gap: 12, marginTop: "20px" }}
            >
              <button
                className="glass-button"
                type="submit"
                disabled={isSubmitting}
              >
                {isSubmitting ? "Publishing..." : "Publish Album"}
              </button>

              <button
                className="glass-button"
                type="button"
                disabled={isSubmitting}
                onClick={handleGoBackToStepOne}
              >
                Back
              </button>
              <button
                className="glass-button"
                type="button"
                disabled={isSubmitting}
                onClick={() => navigate("/player")}
              >
                Back to main page
              </button>
            </div>
          </div>
        </form>
      )}
    </div>
  );
}
