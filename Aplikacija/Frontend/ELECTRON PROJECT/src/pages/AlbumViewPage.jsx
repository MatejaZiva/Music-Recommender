import { createRoot } from 'react-dom/client';
import Playback from '../components/main_components/Playback'
import Sidebar from '../components/main_components/Sidebar'
import Uploader from '../components/Uploader'
import AlbumView from '../components/AlbumView';

const AlbumViewPage = () => {
  return (
  <>
  <div className="main-content">
    <AlbumView/>
  </div>
  </>
  );
}

export default AlbumViewPage;