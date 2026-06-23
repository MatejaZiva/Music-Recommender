import { createRoot } from 'react-dom/client';
import Playback from '../components/main_components/Playback'
import Sidebar from '../components/main_components/Sidebar'
import Uploader from '../components/Uploader'
import AlbumView from '../components/AlbumView';
import { apiFetch } from '../api/apiClient';

const AlbumViewPage = () => {

  const result = apiFetch(`https://192.168.1.30:3000/album/retrieve/${albumId}`)
 
  return (
  <>
  <div className="main-content">
    <AlbumView/>
  </div>
  </>
  );
}

export default AlbumViewPage;