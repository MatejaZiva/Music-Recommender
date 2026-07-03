import { createRoot } from "react-dom/client";
import SongLyrics from "../components/song/SongLyrics";
import SongComments from "../components/song/SongComments";
import SongHeader from "../components/song/SongHeader";
import { useNavigate, useParams } from "react-router-dom";
import "../styles/index.css";
import albumCover from "../a_mockery/In Utero - Cover.png";
import icon1 from "../a_mockery/user/User1 - Icon.png";
import icon2 from "../a_mockery/user/User2 - Icon.png";
import MediaHeader from "../components/reusable/MediaHeader";
import { getSongCard } from "../api/songApi";
import { useEffect, useState } from "react";
import useStore from "../store/store";
import { Heart } from "lucide-react";
import VotingSection from "../components/VotingSection";

const SongPage = () => {
  const { songId } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const user = useStore((s) => s.user);

  const isStandard = user?.typeOfUser === "standard";
  const isAdministrator = user?.typeOfUser === "administrator";

  useEffect(() => {
    const load = async () => {
      let data = await getSongCard(songId); //pogledaj ovo idk
      ("🚀 ~ load ~ data:", data);
      ("timestamp", data?.comments?.timeStamp);
      const res = data.songCard;
      const song = {
        //za pesmu header
        //za pesmu
        id: res.id,
        name: res.songName,
        albumId: res.albumId,
        albumName: res.albumName,
        artist: res.name,
        artistId: res?.ownerId,
        pictureLocation: res.pictureLocation,
        songFavorited: res.songFavorited,
        songLiked: res.songLiked,
      };

      setData({
        song,
        lyrics: res?.lyrics,
        comments: data?.comments,
        timeStamp: res?.timeStamp,
      });
    };
    load();
  }, [songId]);

  ("🚀 ~ SongPage ~ data:", data);

  return (
    <>
      <MediaHeader
        item={data?.song}
        type="song"
        editMode={false}
        isStandard={isStandard}
        isLiked={data?.song?.songLiked}
        isFavorited={data?.song?.songFavorited}
        isAdministrator={isAdministrator} />
      <SongLyrics lyrics={data?.lyrics} />
      <SongComments
        key={songId}
        comments={data?.comments}
        songId={data?.song?.id}
        timeStamp={data?.timeStamp}
      />
      <VotingSection songId={songId}/>
    </>
  );
};

export default SongPage;
