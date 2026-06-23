import { useRef, useState } from "react";
import { parseSong } from "../services/parseSong";

export default function useAlbumForm() {
  const fileInputRef = useRef(null);
  const songsInputRef = useRef(null);

  const [cover, setCover] = useState(null);
  const [songs, setSongs] = useState([]);
  const [coverFile, setCoverFile] = useState(null);

  const handleCoverClick = () => fileInputRef.current?.click();
  const handleSongsClick = () => songsInputRef.current?.click();

  const onCoverChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setCoverFile(file);

    const url = URL.createObjectURL(file);
    setCover(url);

    setSongs((prev) =>
      prev.map((s) => ({ ...s, cover: url }))
    );
  };

  const onSongsChange = async (e) => {
    const files = Array.from(e.target.files || []);
    const parsed = await Promise.all(files.map(parseSong));

    const finalSongs = cover
      ? parsed.map((s) => ({ ...s, cover }))
      : parsed;

    setSongs(prev => [...prev, ...finalSongs]);
  };

  const updateSong = (id, field, value) => {
    setSongs((prev) =>
      prev.map((s) =>
        s.id === id ? { ...s, [field]: value } : s
      )
    );
  };

  return {
    fileInputRef,
    songsInputRef,

    cover,
    coverFile,
    songs,

    handleCoverClick,
    handleSongsClick,
    onCoverChange,
    onSongsChange,
    updateSong,

    setSongs,
    setCoverFile,
  };
}

