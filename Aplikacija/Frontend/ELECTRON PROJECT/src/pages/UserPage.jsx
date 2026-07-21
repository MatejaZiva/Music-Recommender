import { useNavigate, useParams } from "react-router-dom";
import icon from "@assets/prodigy-icon.jpg";
import banner from "@assets/prodigy-banner.png";
import cover1 from "@assets/prodigy-fat_of_the_land.jpg";
import cover2 from "@assets/prodigy-invaders_must_die.jpg";

import iconStandard from "@assets/User1 - Icon.png";
import bannerStandard from "@assets/User1 - Banner.png";
// import playlistCover1 from "@assets/playlist-cover1.jpg"
import "../styles/index.css";
import UserHeader from "../components/UserHeader";
import { getUserPage } from "../api/userApi";
import { useEffect, useState } from "react";
import useStore from "../store/store";
import TopSongs from "../components/UserPageComponents/TopSongs";
import Favourites from "../components/UserPageComponents/Favourites";
import Playlists from "../components/UserPageComponents/Playlists";
import Albums from "../components/UserPageComponents/Albums";
import { useTranslation } from "react-i18next";
const UserPage = () => {
  const navigate = useNavigate();
  const { type, id } = useParams();
  const [userData, setUserData] = useState(null);
  const user = useStore((s) => s.user);
  const {t} = useTranslation(); 
  
  useEffect(() => {
    if (!id) return;
    getUserPage(id).then(setUserData).catch(console.error);
  }, [id]);


  if (!userData) {
    return <div>{t("Loading...")}</div>;
  }

  let isFollowing;
  let numberOfFollowers;
  let header;
  if (type === "artist") {
    header = userData.userPage.artistInfo;
    numberOfFollowers = userData.userPage.numberOfFollowers;
    isFollowing = userData.userPage.isFollowing;
  } else header = userData.userPage.userInfo;

  const isMine = header?.id === user?.id;

  let playlists;
  if (type === "standard") {
    playlists = userData?.userPage?.playlists?.map((p) => ({
      ...p,
      ownerId: id,
    }));
  }
  console.log("data korisnika je:", userData);

  return (
    <>
      <UserHeader
        pfp={header?.pictureLocation}
        bio={header?.description}
        name={header?.name}
        tag={header?.uniquetag}
        type={type}
        isMine={isMine}
        numberOfFollowers={numberOfFollowers}
        userId={id}
        friendStatus={header?.friendStatus}
        didISendIt={header?.didISendIt}
        viewingUser={user?.typeOfUser}
        isFollowing={isFollowing}
        isBanned={userData.userPage.isBanned}
        isBannedForever={userData.userPage.isBannedForever}
      />
      {type === "artist" && (
        <>
          <div className="flex-row" style={{gap: "60px"}}>
            <div className="flex-size-50">
              <TopSongs   listOfSongs={userData?.userPage?.songs?.map((song) => ({
    ...song,
    artist: header?.name,
    artistId: id,
  }))} artist ={header?.name} artistId = {id} />{" "}
            </div>
            <div className="flex-size-50">
              <Albums albums={userData?.userPage?.albums} />
            </div>
          </div>
        </>
      )}

      {type === "standard" && (
        <div className="flex-col" style={{ gap: 30}}>
          <Favourites
            listOfSongs={userData?.userPage.songsPage}
            listOfAlbums={userData?.userPage?.albumsPage}
          />
          <Playlists playlists={playlists} />
        </div>
      )}
    </>
  );
};
export default UserPage;


