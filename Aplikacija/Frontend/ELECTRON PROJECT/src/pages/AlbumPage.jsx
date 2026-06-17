import { createRoot } from 'react-dom/client';
import Playback from '../components/main_components/Playback'
import Sidebar from '../components/main_components/Sidebar'
import Uploader from '../components/Uploader'
import Albums from '../components/Albums';

const AlbumPage = () => {
  return (
  <>
  <div className="main-content">
    <Albums/>
  </div>

  </>
  );
}

export default AlbumPage;