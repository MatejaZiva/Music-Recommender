import { useState } from "react";

export function DeleteItem({ 
  itemId, 
  deleteAction, 
  onDeleted, 
  label = "Delete", 
  itemName = "item" 
}) {
  const [loading, setLoading] = useState(false);

  const handleDeleteItem = async () => {
    // Dinamičan tekst potvrde na osnovu toga šta brišemo
    const confirmed = window.confirm(`Are you sure you want to delete this ${itemName}?`);
    if (!confirmed) return;

    setLoading(true);

    try {
      await deleteAction(itemId);
      // Opciono pozivamo callback ako želimo da sklonimo item iz UI-a bez refresh-a
      if (onDeleted) onDeleted(itemId);
    } catch (err) {
      console.error(`Greška pri brisanju ${itemName}:`, err);
      alert(`Došlo je do greške pri brisanju: ${itemName}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      onClick={handleDeleteItem}
      className="glass-button"
      style={{ color: "#ff4d4d" }} // Crvena boja za destruktivne akcije
      disabled={loading}
      title={`Delete ${itemName}`}
    >
      {loading ? "Deleting..." : label}
    </button>
  );
}

export function BanUser({ userId, banAction }) {
  const [loading, setLoading] = useState(false);
  const [duration, setDuration] = useState("7d"); // Početna vrednost na 7d

  // Mape za tekst koji se prikazuje u promptu i alertu
  const durationMapInfo = {
    "7d": "7 Days",
    "30d": "30 Days",
    "permanent": "Permanent",
  };

  const handleBanUser = async () => {
    const confirmed = window.confirm(
      `Are you sure you want to ban this user for: ${durationMapInfo[duration]}?`
    );
    if (!confirmed) return;

    setLoading(true);

    try {
      // Šaljemo direktno string ("7d", "30d" ili "permanent") API funkciji
      await banAction(userId, duration);
      alert(`Korisnik je uspešno banovan na period: ${durationMapInfo[duration]}`);
    } catch (err) {
      console.error("Greška pri banovanju korisnika:", err);
      alert("Došlo je do greške pri banovanju korisnika.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
      <select 
        value={duration} 
        onChange={(e) => setDuration(e.target.value)} 
        disabled={loading}
        className="glass-button" 
        style={{ cursor: "pointer" }}
      >
        <option value="7d">7 Days</option>
        <option value="30d">30 Days</option>
        <option value="permanent">Permanent</option>
      </select>
      
      <button 
        onClick={handleBanUser} 
        disabled={loading}
        className="glass-button"
        style={{ color: "#ff4d4d", fontWeight: "bold" }} 
      >
        {loading ? "Banning..." : "Ban User"}
      </button>
    </div>
  );
}