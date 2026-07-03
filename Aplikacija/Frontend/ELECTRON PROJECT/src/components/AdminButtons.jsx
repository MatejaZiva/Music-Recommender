import { useState } from "react";

export function DeleteItem({ itemId, deleteItem, onDeleted }) {
  const [loading, setLoading] = useState(false);

  const handleDeleteItem = async () => {
    const confirmed = window.confirm("Delete this item?");
    if (!confirmed) return;

    setLoading(true);

    try {
      await deleteItem(itemId);
      onDeleted?.(itemId);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      onClick={handleDeleteItem}
      className="glass-button"
      style={{ color: "red" }}
      disabled={loading}
    >
      {loading ? "Deleting..." : "Delete item"}
    </button>
  );
}

import { useState } from "react";

export function BanUser({ userId, banUser }) {
  const [loading, setLoading] = useState(false);
  const [duration, setDuration] = useState("day");

  const durationMap = {
    day: 1,
    month: 30,
    year: 365,
    forever: null,
  };

  const handleBanUser = async (e) => {
    const value = e.target.value;
    setDuration(value);

    setLoading(true);

    try {
      await banUser(userId, durationMap[value]);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <select value={duration} onChange={handleBanUser} disabled={loading}>
      <option value="day">1 Day</option>
      <option value="month">1 Month</option>
      <option value="year">1 Year</option>
      <option value="forever">Forever</option>
    </select>
  );
}