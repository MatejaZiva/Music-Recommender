import { createRoot } from 'react-dom/client';
import Playback from '../components/main_components/Playback';
import Uploader from '../components/Uploader';
import Queue from '../components/Queue';
import Cover from '../components/Cover';
import Sidebar from '../components/main_components/Sidebar';
import Search from '../components/main_components/Search';




const PlayerPage = () => {
  return (
  <>
  <Playback/>
  <Uploader/>
  <Cover/>
  <Sidebar/>
  <Search/>
  </>
  );
}

export default PlayerPage;