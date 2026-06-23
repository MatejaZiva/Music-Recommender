import { createRoot } from 'react-dom/client';
import Playlists from '../components/Playlists';
import { useNavigate } from 'react-router-dom';
import  useStore  from '../store/store';
import { useState } from 'react';
import CreatePlaylistModal from '../components/CreatePlaylistModal';

const playlist1 = {
  id: 1,
  name: 'playlist1',
  owner: 'owner1',
  cover: 'https://i.scdn.co/image/ab67616d0000b273b1d9c2e5b4f9e1a2c6a6c9d2',
  date: '2022-01-01',
  //songs: [song1, song2, song3],
}



const PlaylistPage = () => {
  const navigate = useNavigate();
  const user_id = useStore(state => state.user?.id);
  const [showModal, setShowModal] = useState(false);
  return (
  <>
    <div className="main-content">
      <Playlists user_id={user_id}/>
      <button onClick={() => navigate(-1)}>Go Back</button>
      <button onClick={() => setShowModal(true)}>Add a playlist</button>
      {showModal && (
        <CreatePlaylistModal
        showModal={showModal}
        onClose={() => setShowModal(false)}
        />
      )}
    </div>
  </>
  );
}

export default PlaylistPage;