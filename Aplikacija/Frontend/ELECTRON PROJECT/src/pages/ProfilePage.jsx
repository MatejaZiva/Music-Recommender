import { createRoot } from 'react-dom/client';
import Playback from '../components/Playback';
import Uploader from '../components/Uploader';
import Queue from '../components/Queue';
import Cover from '../components/Cover';
import Sidebar from '../components/Sidebar';




const ProfilePage = () => {
  return (
  <>
  <IconBanner/>
  <Bio/>
  <FavouriteSongs/>
  <FavouriteAlbum/>
  <Statistics/>
  <Playlists/>
  <Friends/>
  </>
  );
}

export default ProfilePage;