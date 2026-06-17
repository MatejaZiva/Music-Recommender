import { createRoot } from 'react-dom/client';
import  SongLyrics  from "../components/song/SongLyrics"
import   SongComments  from "../components/song/SongComments"
import  SongHeader  from "../components/song/SongHeader"
import { useNavigate } from "react-router-dom";
import "../styles/index.css";
import albumCover from "../a_mockery/In Utero - Cover.png";
import icon1 from "../a_mockery/user/User1 - Icon.png";
import icon2 from "../a_mockery/user/User2 - Icon.png";

const SongPage = () => {
    const navigate = useNavigate();
        const song = {
            name: "All apologies",
            id: 1,
            artist: "Nirvana",
            artistId: 1,
            albumName: "In Utero",
            albumId: 1,
            albumCover: albumCover,
            views: 0
            
        };

        const lyrics = "What else should I be?\nAll apologies\nWhat else could I say?\nEveryone is gay\nWhat else could I write?\nI don't have the right\nWhat else should I be?\nAll apologies\n\nIn the sun, in the sun I feel as one\nIn the sun, in the sun\nMarried, buried\n\nI wish I was like you\nEasily amused\nFind my nest of salt\nEverything is my fault\nI'll take all the blame\nAqua seafoam shame\nSunburn, freezer burn\nChoking on the ashes of her enemy\nIn the sun, in the sun I feel as one\nIn the sun, in the sun\nMarried, buried\nYeah, yeah, yeah, yeah";

        const comments = [
            {
                id: 1,
                icon: icon1,
                text: "ok song",
                user: {
                    id: 1,
                    name: "John"
                }
            },
            {
                id: 2,
                icon: icon2,
                text: "great song!",
                user: {
                    id: 2,
                    name: "Jane Doe"
                },
                likes: 0,
            }
        ];

    return (
  <>
  <SongHeader song={song}/>
  <SongLyrics lyrics={lyrics}/>
  <SongComments comments={comments}/>
  </>
  )
}

export default SongPage;