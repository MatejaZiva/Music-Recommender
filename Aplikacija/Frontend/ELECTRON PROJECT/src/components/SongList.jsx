import SongCard from "./reusable/SongCard";

export default function SongList({songs = [] /*,editMode*/}) {
    return(
        <div className="song-list">
            {songs.map((song, index) => (
                <SongCard
                  key={song.id}
                  song={song}
                  index={index}
                  />
            ))}
        </div>
    );
}