import { useStore } from "zustand";
import SongCard from "./reusable/SongCard";
import { SortableContext, verticalListSortingStrategy } from "@dnd-kit/sortable";

export default function SongList({ songs = [], editMode, onDelete }) {
  
  return (
    <div className="song-list">
      <SortableContext
        items={songs.map((s) => s.id)}
        strategy={verticalListSortingStrategy}
      >
        {songs.map((song, index) => (
          <SongCard
            songList = {songs}
            key={song.id}
            song={song}
            index={index}
            editMode={editMode}
            onDelete={onDelete}
          />
        ))}
      </SortableContext>
    </div>
  );
}