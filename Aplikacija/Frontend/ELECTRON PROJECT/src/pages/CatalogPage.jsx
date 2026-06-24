import { createRoot } from 'react-dom/client';
import Playback from '../components/main_components/Playback'
import Sidebar from '../components/main_components/Sidebar'
import Uploader from '../components/Uploader'
import MediaHeader from '../components/reusable/MediaHeader';
import { apiFetch } from '../api/apiClient';
import { fetchAlbumDetails } from '../api/fetchInfo/fetchAlbumDetails';

const CatalogPage = () => {

 
  return (
  <>
  <div className="main-content">
    <MediaHeader/>
    <SongList/>
  </div>
  </>
  );
}

export default CatalogPage;