import { useState } from "react";
import { useTranslation } from "react-i18next";
import useMessageStore from "../store/messageStore";


export function DeleteItem({ 
  itemId, 
  deleteAction, 
  onDeleted, 
  label = "Delete", 
  itemName = "item" 
}) {
  const [loading, setLoading] = useState(false);
  const {t} = useTranslation();
  const showMessage = useMessageStore((s) => s.showMessage);
  
  const handleDeleteItem = async () => {
    const confirmed = window.confirm(`Are you sure you want to delete this ${itemName}?`);
    if (!confirmed) return;

    setLoading(true);

    try {
      await deleteAction(itemId);
      if (onDeleted) onDeleted(itemId);
    } catch (err) {
      console.error(`Error with deleting ${itemName}:`, err);
      showMessage(`Error with deleting: ${itemName}`, "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      onClick={handleDeleteItem}
      className="glass-button"
      style={{ color: "#ff4d4d" }} 
      disabled={loading}
      title={`Delete ${itemName}`}
    >
      {loading ? t("Deleting...") : label}
    </button>
  );
}

export function BanUser({ userId, banAction }) {
  const [loading, setLoading] = useState(false);
  const [duration, setDuration] = useState("7d"); 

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
      await banAction(userId, duration);
      showMessage(`Korisnik je uspešno banovan na period: ${durationMapInfo[duration]}`, "success");
    } catch (err) {
      console.error("Greška pri banovanju korisnika:", err);
      showMessage("Došlo je do greške pri banovanju korisnika.", "error");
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