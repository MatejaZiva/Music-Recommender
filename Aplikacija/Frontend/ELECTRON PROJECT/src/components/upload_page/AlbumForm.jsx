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
import useMessageStore from "../../store/messageStore";
import { useTranslation } from "react-i18next";

export default function AlbumForm() {
  const { t } = useTranslation();
  const token = useStore((s) => s.accessToken);
  const user = useStore((s) => s.user);
  const setCurrentAlbum = useStore((s) => s.setCurrentAlbum);
  const setAlbums = useStore((s) => s.setAlbums);
  const navigate = useNavigate();
  const showMessage = useMessageStore((s) => s.showMessage);

  const [step, setStep] = useState(1);
  const [albumId, setAlbumId] = useState(null);
  const [errorMessage, setErrorMessage] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [albumData, setAlbumData] = useState({
    name: "",
    genre: "Pop",
  });
  const defaultCover = `https://groove-wired-ensnare.ngrok-free.dev/pictures/1.jpeg`;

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


  const handleCreateAlbum = async (e) => {
    e.preventDefault();

    if (!albumData.name) {
      showMessage(t("Please enter a album name."), "error");
      return;
    }
        if (albumData.name.length < 3 ) {
      showMessage(t("Please enter a valid album name (>2 characters)"), "error");
      return;
    }

    if (!coverFile) {
      showMessage(t("Please select a cover image."), "error");
      return;
    }

    setStep(2);
  };


  const triggerPublishConfirmation = (e) => {
    e.preventDefault();

    
    if (songs.length === 0) {
      showMessage(t("Add at least one song ."), "error");
      return;
    }

    setIsModalOpen(true);
  };


  const handleExecutePublishWorkflow = async () => {
    setIsModalOpen(false);
    setIsSubmitting(true);

    try {
      const albumForm = new FormData();
      albumForm.append("name", albumData.name);
      albumForm.append("picture", coverFile);

      const albumResult = await uploadAlbum(albumForm);

      if (!albumResult || albumResult.status !== 201) {
        showMessage(
          t("Album creation failed. Please check your network or try again."), "error"
        );
        setIsSubmitting(false);
        return;
      }

      const generatedAlbumId = albumResult.data.albumId;
      setAlbumId(generatedAlbumId);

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
        showMessage(t("Server error, please try again later"), "error");
        setIsSubmitting(false);
        return;
      }

      const res = await apiFetch(
        `https://groove-wired-ensnare.ngrok-free.dev/album/publish/${generatedAlbumId}`,
        {
          method: "PUT",
          credentials: "include",
        },
      );
      
      showMessage(t("Your album has been published!"), "success")
      navigate("/player");
    } catch (error) {
      console.error(error);
      setErrorMessage(
        t("Server error or network breakdown occurred. Please try again later."), "error"
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleGoBackToStepOne = () => {
    setErrorMessage("");
    setStep(1);
  };


  return (
    <div style={{ position: "relative" }}>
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
              {t("Publish Album")}
            </h3>
            <p
              style={{
                color: "rgba(255, 255, 255, 0.8)",
                fontSize: "1rem",
                lineHeight: "1.5",
              }}
            >
              {t("Are you sure you want to proceed? Once published, you will not be able to edit any details or tracks anymore. You can only completely delete the album.")}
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
                {t("Yes, Publish")}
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
                {t("Cancel")}
              </button>
            </div>
          </div>
        </div>
      )}

      {step === 1 && (
        <form onSubmit={handleCreateAlbum}>
          <div className="flex-col" style={{ gap: 12 }}>
            <h1>{t("Upload Album")}</h1>
            <h2>{t("Step 1")}</h2>
            <div className="flex-row-center" style={{ gap: 12 }}>
              <label htmlFor="albumName">{t("Enter the album name:")}</label>
              <input
                type="text"
                name="albumName"
                id="albumName"
                placeholder={t("Album name...")}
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
              <label>{t("Upload album cover:")}</label>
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
              <label>{t("Choose a genre: ")}</label>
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
                <option value="Pop">{t("Pop")}</option>
                <option value="Rock">{t("Rock")}</option>
                <option value="Hip-Hop">{t("Hip-Hop")}</option>
                <option value="Jazz">{t("Jazz")}</option>
                <option value="Electronic">{t("Electronic")}</option>
                <option value="Folk">{t("Folk")}</option>
                <option value="Country">{t("Country")}</option>
                <option value="Classical">{t("Classical")}</option>
                <option value="Metal">{t("Metal")}</option>
                <option value="R&B">{t("R&B")}</option>
                <option value="Disco">{t("Disco")}</option>
                <option value="Latin">{t("Latin")}</option>
                <option value="other">{t("Other")}</option>
              </select>
            </div>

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
                {t("Next")}
              </button>

              <button
                className="glass-button"
                type="button"
                onClick={() => navigate(-1)}
              >
                {t("Back")}
              </button>
            </div>
          </div>
        </form>
      )}

      {/* STEP 2 */}
      {step === 2 && (
        <form onSubmit={triggerPublishConfirmation}>
          <div>
            <h2>{t("Add Songs")}</h2>

            <p>{t("Selected songs:")}</p>
            <input
              type="file"
              multiple
              accept=".mp3,.wav,audio/mpeg,audio/wav"
              onChange={onSongsChange}
              disabled={isSubmitting}
            />

            {songs.length === 0 && <p>{t("No songs selected")}</p>}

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
                  placeholder={t("Song name")}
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
                  {t("Remove")}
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
                  {song.lyrics ? t("Lyrics Added ✓") : t("Add lyrics (Optional)")}
                </button>
              </div>
            ))}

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
                {isSubmitting ? t("Publishing...") : t("Publish Album")}
              </button>

              <button
                className="glass-button"
                type="button"
                disabled={isSubmitting}
                onClick={handleGoBackToStepOne}
              >
                {t("Back")}
              </button>
              <button
                className="glass-button"
                type="button"
                disabled={isSubmitting}
                onClick={() => navigate("/player")}
              >
                {t("Back to main page")}
              </button>
            </div>
          </div>
        </form>
      )}
    </div>
  );
}
