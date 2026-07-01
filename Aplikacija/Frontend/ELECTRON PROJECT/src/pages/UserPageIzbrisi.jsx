import { useNavigate } from "react-router-dom";
import icon from "@assets/prodigy-icon.jpg";
import banner from "@assets/prodigy-banner.png";
import cover1 from "@assets/prodigy-fat_of_the_land.jpg";
import cover2 from "@assets/prodigy-invaders_must_die.jpg";

import iconStandard from "@assets/User1 - Icon.png";
import bannerStandard from "@assets/User1 - Banner.png";
// import playlistCover1 from "@assets/playlist-cover1.jpg"
import "../styles/index.css";

const UserPage = () => {
  const navigate = useNavigate();

  const profile1 = {
    id: 1,
    type: "artist",
    name: "The Prodigy",
    followers: "2.1M",
    bio: "British electronic music group formed in 1990.",
    icon,
    banner,

  };

  const profile2 = {
    id: 2,
    type: "standard",
    name: "John Doe",
    friends: "11",
    bio: "Just a guy listenin to sum music. Peace out! ✌️",
    icon,
    banner,
  };

  const profile = profile2; // Change this to profile2 to test the standard user view

  //artist deo
  const songs = [
    { id: 1, name: "Firestarter", views: "1.23B", duration: "3:40" },
    { id: 2, name: "Breathe", views: "532M", duration: "5:35" },
    { id: 3, name: "Smack My Bitch Up", views: "800M", duration: "5:43" },
    { id: 4, name: "Omen", views: "300M", duration: "3:36" },
    { id: 5, name: "Voodoo People", views: "450M", duration: "6:25" },
  ];

  const albums = [
    { id: 1, name: "Invaders Must Die", cover: cover2 },
    { id: 2, name: "Fat of the Land", cover: cover1 },
    { id: 3, name: "Music for the Jilted Generation", cover: cover1 },
    { id: 4, name: "The Day Is My Enemy", cover: cover2 },
  ];

  //user deo
  const playlists = [
    { id: 1, name: "chill vibes", cover: cover1, visibility: "public" },
    { id: 2, name: "workout mix", cover: cover2, visibility: "private" },
    { id: 3, name: "study focus", cover: cover1, visibility: "public" },
    { id: 4, name: "party playlist", cover: cover2, visibility: "friends" }
  ];
  
const favouriteSongs = [
  { id: 1, name: "Firestarter", cover: cover1 },
  { id: 2, name: "Breathe", cover: cover2 },
  { id: null, name: "", cover: null },
  { id: null, name: "", cover: null }
]

const favouriteAlbum =
  { id: 1, name: "Fat of the Land", cover: cover1 }

// const genreStatistics = {
//   "Electronic": 40,
//   "Rock": 30,
//   "Hip-Hop": 20,
//   "Pop": 10
// }

// const mostPlayedSongs = [
//   { id: 1, name: "Firestarter", cover: cover1, plays: 123456 },
//   { id: 2, name: "Breathe", cover: cover2, plays: 98765 },
//   { id: 3, name: "Smack My Bitch Up", cover: cover1, plays: 54321 },  
//   { id: 4, name: "Omen", cover: cover2, plays: 30000 },
//   { id: 5, name: "Voodoo People", cover: cover1, plays: 25000 },
//   { id: 6, name: "Out of Space", cover: cover2, plays: 15000 },
//   { id: 7, name: "Invaders Must Die", cover: cover2, plays: 10000 },
//   { id: 8, name: "The Day Is My Enemy", cover: cover2, plays: 5000 },
//   { id: 9, name: "Nasty", cover: cover1, plays: 1000 },
//   { id: 10, name: "Charlatan", cover: cover2, plays: 500 }
// ];

  return (
    <div className="profilePage">

      {/* BANNER */}
      <div className="banner">
        <img src={profile.banner} />
      </div>

      {/* HEADER */}
      <div className="profileHeader">
        <div className="iconWrap">
          <img src={profile.icon} />
        </div>

        <div className="profileInfo">
          <h1>{profile.name}</h1>
          <p>@{profile.username}</p>
          <span>{profile.followers} followers</span>
        </div>

        <button className="followBtn">+</button>
      </div>

      {/* BIO */}
      <div className="bio">
        {profile.bio}
      </div>

      {profile.type === "artist" && (
        <div className="artistContent">
          {/* ARTIST-SPECIFIC CONTENT */}
          {/* CONTENT GRID */}
      <div className="contentGrid">

        {/* SONGS */}
        <div className="songsBox">
          <h3>Top songs</h3>

          <ul>
            {songs.map((s, i) => (
              <li key={s.id}>
                <span className="index">{i + 1}</span>
                <span className="name">{s.name}</span>
                <span className="views">{s.views}</span>
              </li>
            ))}
          </ul>

          <button className="discographyBtn">
            Check full discography
          </button>
        </div>

        {/* ALBUMS */}
        <div className="albumsBox">
          {albums.map(a => (
            <div key={a.id} className="albumCard">
              <img src={a.cover} className="albumCover" />
              <p>{a.name}</p>
            </div>
          ))}
        </div>

        </div>

      </div>
    )}
 {/* STANDARD USER PAGE */}
    {profile.type === "standard" && (
  <div className="standardLayout">

    {/* LEFT SIDE */}
    <div className="leftPanel">

      {/* USER INFO CARD */}
      <div className="userCard">
        <img className="userIcon" src={profile.icon} />
        
        <div className="userMeta">
          <h2>{profile.name}</h2>
          <p>@{profile.username}</p>
          <span>{profile.friends} friends</span>
        </div>
      </div>

      {/* PLAYLISTS */}
      <div className="section">
        <h3>Playlists</h3>

        <div className="playlistGrid">
          {playlists.map(p => (
            <div key={p.id} className="playlistCard" onClick={() => navigate(-1)}>
              <img src={p.cover} />
              <p>{p.name}</p>
            </div>
          ))}
        </div>
      </div>

    </div>

    {/* RIGHT SIDE */}
    <div className="rightPanel">

      {/* FAV SONGS */}
      <div className="section">
        <h2>___FAVOURITE SONGS</h2>

        <div className="songsGrid">
          {favouriteSongs.map(s => (
            <div key={s.id} className="songCard">
              <img src={s.cover} />
              <p>{s.name}</p>
            </div>
          ))}
        </div>
      </div>

      {/* FAV ALBUM */}
      <div className="section">
        <h2>FAVOURITE ALBUM</h2>

        <div className="albumCardLarge">
          <img src={favouriteAlbum.cover} />
          <p>{favouriteAlbum.name}</p>
        </div>
      </div>

      </div>
      </div>
    )}

  </div>
);
}
export default UserPage;