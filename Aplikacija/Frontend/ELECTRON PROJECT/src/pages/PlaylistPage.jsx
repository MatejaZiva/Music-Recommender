import Playlists from '../components/MyPlaylists';
import { useNavigate } from 'react-router-dom';
import useStore from '../store/store';
import { useState } from 'react';
import CreatePlaylistModal from '../components/CreatePlaylistModal';
import { useTranslation } from "react-i18next";

const PlaylistPage = () => {
  const navigate = useNavigate();
  const user_id = useStore(state => state.user?.id);
  const [showModal, setShowModal] = useState(false);
    const {t} = useTranslation(); 
  
  return (
    <>
      <div>
               <p 
          className="light-blue-text-glow section-title" 
          style={{ fontSize: "40px", marginLeft: "20px", marginBottom: "20px", marginTop: "15px" }}
        >
          {t("My Playlists").toUpperCase()}
        </p>
        <Playlists user_id={user_id} />
        
        <button className="glass-button" onClick={() => setShowModal(true)}>Add a playlist</button>
        
        {showModal && (
          <CreatePlaylistModal
          
            onClose={() => setShowModal(false)}
          />
        )}
      </div>
    </>
  );
}

export default PlaylistPage;