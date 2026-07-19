import { useState, useEffect } from "react";
import { SearchIcon } from "lucide-react";
import { useTranslation } from "react-i18next";

export default function SongSearchBar({ onSearch }) {
  const [input, setInput] = useState("");
    const {t} = useTranslation();
  

  useEffect(() => {
    const timeout = setTimeout(() => {
      if (input.trim().length >= 3) {
        onSearch(input.trim());
      } else if (input.trim().length === 0) {
        onSearch(""); 
      }
    }, 400);

    return () => clearTimeout(timeout);
  }, [input, onSearch]);

  return (
    <div className="song-search-container" style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px' }}>
      <input
        className="glass-input" 
        value={input}
        onChange={(e) => setInput(e.target.value)}
        placeholder={t("Search for a song...")}
        style={{ padding: '8px', borderRadius: '4px', border: '1px solid #ccc' }}
      />
      <div className="glass-button" style={{ cursor: 'default' }}>
        <SearchIcon />
      </div>
    </div>
  );
}