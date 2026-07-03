import Playlists from '../components/MyPlaylists';
import { useNavigate } from 'react-router-dom';
import useStore from '../store/store';
import { useState } from 'react';
import CreatePlaylistModal from '../components/CreatePlaylistModal';

const PlaylistPage = () => {
  const navigate = useNavigate();
  const user_id = useStore(state => state.user?.id);
  const [showModal, setShowModal] = useState(false);

  return (
    <>
      <div>
        {/* Komponenta sama brine o osvežavanju preko Zustand-a */}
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