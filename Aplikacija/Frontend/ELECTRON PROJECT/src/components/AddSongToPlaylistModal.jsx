import { sendPlaylist } from "../api/sendInfo/sendPlaylist";
import useStore from "../store/store";
import { useEffect, useState } from "react";
import { fetchPlaylists } from "../api/fetchInfo/fetchPlaylists";
import { sendSongToPlaylist } from "../api/sendInfo/sendSongToPlaylist";
import CatalogCard from "./reusable/CatalogCard";
import GlassModal from "./GlassModal"; // Obavezno prilagodi putanju do tvoje GlassModal komponente!

export default function AddSongToPlaylistModal({ song, onClose }) {
  const [error, setError] = useState(null);
  const [playlistsData, setPlaylistsData] = useState([]);
  const [selectedPlaylists, setSelectedPlaylists] = useState([]);
  const [loading, setLoading] = useState(false);
  const user = useStore((s) => s.user);

  useEffect(() => {
    if (!user?.id) return;

    const loadPlaylists = async () => {
      try {
        const data = await fetchPlaylists(user.id);
        setPlaylistsData(data);
      } catch (err) {
        setError(err.message);
      }
    };

    loadPlaylists();
  }, [user]);

  const togglePlaylist = (playlistId) => {
    if (loading) return; // Zabranjeno menjanje dok traje slanje
    setSelectedPlaylists((prev) =>
      prev.includes(playlistId)
        ? prev.filter((id) => id !== playlistId)
        : [...prev, playlistId]
    );
  };

  const handleAccept = async () => {
    if (loading) return;
    if (selectedPlaylists.length === 0) {
      onClose();
      return;
    }

    setLoading(true);
    setError(null);

    try {
      await Promise.allSettled(
        selectedPlaylists.map((id) => sendSongToPlaylist(id, song.id))
      );
      onClose();
    } catch (err) {
      console.error("Kritična greška u modal zahtevu:", err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <GlassModal
      isOpen={true} // Zato što se modal mountuje tek kad showPlaylistModal postane true u SongCard-u
      onClose={onClose}
      title="Add to Playlist"
      maxWidth="750px" // Dajemo malo više prostora pošto su plejliste u redu
    >
      {/* Kontejner za plejliste (flex-row, sa prelamanjem) */}
      <div
        style={{
          display: "flex",
          flexDirection: "row",
          flexWrap: "wrap", // Ako ima puno plejlisti, preći će u novi red
          gap: "20px",
          justifyContent: "center",
          padding: "10px",
          maxHeight: "50vh", // Skrol bar ako korisnik ima previše plejlisti
          overflowY: "auto",
        }}
      >
        {playlistsData.map((playlist) => {
          const isSelected = selectedPlaylists.includes(playlist.id);

          return (
            <div
              key={playlist.id}
              onClick={() => togglePlaylist(playlist.id)}
              style={{
                position: "relative",
                cursor: loading ? "default" : "pointer",
                pointerEvents: loading ? "none" : "auto",
                borderRadius: "16px",
                padding: "8px",
                transition: "all 0.3s ease",
                // STIL ZA SELEKTOVANO: Glow efekat ivica i blago uvećanje
                boxShadow: isSelected
                  ? "0 0 20px 4px rgba(100, 200, 255, 0.6)" // Svetlo plavi/beli odsjaj (promeni boju po želji)
                  : "none",
                transform: isSelected ? "scale(1.05)" : "scale(1)",
                background: isSelected
                  ? "rgba(255, 255, 255, 0.08)"
                  : "transparent",
              }}
            >
              <CatalogCard item={playlist} type="playlist" />
              
              {/* Checkmark ikonica za dodatnu potvrdu izbora */}
              {isSelected && (
                <div
                  style={{
                    position: "absolute",
                    top: "-5px",
                    right: "-5px",
                    background: "#4caf50",
                    color: "white",
                    borderRadius: "50%",
                    width: "24px",
                    height: "24px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontWeight: "bold",
                    boxShadow: "0 2px 5px rgba(0,0,0,0.5)",
                  }}
                >
                  ✓
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Prikaz greške */}
      {error && (
        <div
          style={{
            color: "#ff4a4a",
            padding: "10px",
            textAlign: "center",
            fontSize: "0.9rem",
          }}
        >
          {error}
        </div>
      )}

      {/* Kontrolna dugmad na dnu */}
      <div
        style={{
          display: "flex",
          justifyContent: "center", // Možeš staviti "flex-end" ako želiš dugmiće desno
          gap: "15px",
          marginTop: "20px",
        }}
      >
        <button
          className="glass-button"
          onClick={onClose}
          disabled={loading}
          style={{ background: "rgba(255,255,255,0.05)" }}
        >
          Cancel
        </button>
        <button
          className="glass-button"
          onClick={handleAccept}
          disabled={loading}
        >
          {loading ? "Adding..." : "Accept"}
        </button>
      </div>
    </GlassModal>
  );
}