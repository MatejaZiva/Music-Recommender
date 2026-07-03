import { useState, useEffect } from "react";
import { SearchIcon } from "lucide-react";

export default function SongSearchBar({ onSearch }) {
  const [input, setInput] = useState("");

  // Debounce (čekamo da korisnik prestane da kuca)
  useEffect(() => {
    const timeout = setTimeout(() => {
      if (input.trim().length >= 3) {
        onSearch(input.trim());
      } else if (input.trim().length === 0) {
        onSearch(""); // Očisti pretragu ako je prazno
      }
    }, 400);

    return () => clearTimeout(timeout);
  }, [input, onSearch]);

  return (
    <div className="song-search-container" style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px' }}>
      <input
        className="glass-input" // Iskoristi svoju klasu za input
        value={input}
        onChange={(e) => setInput(e.target.value)}
        placeholder="Search for a song..."
        style={{ padding: '8px', borderRadius: '4px', border: '1px solid #ccc' }}
      />
      <div className="glass-button" style={{ cursor: 'default' }}>
        <SearchIcon />
      </div>
    </div>
  );
}