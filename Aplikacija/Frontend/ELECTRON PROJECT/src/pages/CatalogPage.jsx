import { createRoot } from 'react-dom/client';
import Playback from '../components/main_components/Playback'
import Sidebar from '../components/main_components/Sidebar'
import Uploader from '../components/Uploader'
import MediaHeader from '../components/reusable/MediaHeader';
import { apiFetch } from '../api/apiClient';
import { fetchAlbumDetails } from '../api/fetchInfo/fetchAlbumDetails';
import { useParams } from 'react-router-dom';
import { fetchPlaylistDetails } from '../api/fetchInfo/fetchPlaylistDetails';
import { useEffect, useState } from 'react';
import SongList from '../components/SongList';

const CatalogPage = () => {
  const {type, id} = useParams();
  const [data, setData] = useState({
  header: null,
  songs: []
});
  console.log("CatalogPage|type=", type);
  console.log("ConsolePage|id je", id);
  
    useEffect(() => {
  const load = async () => {
    console.log("LOAD START");

    try {
      console.log("PRE FETCH");
      let data;
      if (type === "playlist")
         data = await fetchPlaylistDetails(id);
      else
         data = await fetchAlbumDetails(id);
      console.log("POST FETCH");
      console.log(data);
      setData({
  header: data.header,
  songs: data.songs.map(song => ({
    id: song.id,
    name: song.songName,
    artist: song.ownerName,
    pictureLocation: song.pictureLocation,
    clicks: song.clicks
  }))
});
    }
    catch (err) {
      console.error("ERROR:", err);
    }
  };

  load();
}, [type, id]);

  return (
    
  <>
  <div className="main-content">
    <MediaHeader item={data.header} type={type}/>
    <SongList songs={data.songs}/> 
  </div>
  </>
  );
}

export default CatalogPage;