import { sendPlaylist } from "../api/sendInfo/sendPlaylist";
import  useStore from "../store/store"
import { useEffect, useState } from "react"

export default function CreatePlaylistModal({ onClose })
{
    const [showModal, setShowModal] = useState(false);
    const [playlistName, setPlaylistName] = useState("");
    const [visibility, setVisibility] = useState("public");
    const [image, setImage] = useState(null);   
    const [error, setError] = useState(null);
    const handleCreatePlaylist = async () => {
        const response = await sendPlaylist(
            playlistName,
            visibility,
            image
        );
        onClose();
    }
    
    return(
        <div className="modal-container">
            <div className="modal">
                <h1>Create Playlist</h1>
                <input 
                type="file" 
                accept="image/*"
                onChange={(e) => setImage(e.target.files[0])}/>
                <label htmlFor="playlist_name">Name: </label>
                <input 
                type="text" 
                placeholder="Add playlist name..."
                id = "playlist_name"
                name = "playlist_name"
                value={playlistName}
                onChange={(e) => setPlaylistName(e.target.value)}/>

                <label htmlFor="visibility_combobox">Choose who can see the playlist </label>
                <select id="visibility_combobox" 
                name="visibility_combobox"
                value = {visibility}
                onChange={(e) => setVisibility(e.target.value)}>
                    <option value="public">Public</option>
                    <option value="private">Private</option>
                </select>
                {error && <div>{error}</div>}

                <button onClick ={handleCreatePlaylist}>Create</button>
                <button onClick={onClose}>Cancel</button>


            </div>
        </div>
    )
}
