import React from "react";
import { useNavigate } from "react-router-dom";
import useStore from "../../store/store";
import "../../styles/index.css";
import {
  Home,
  LogOut,
  DiscAlbum,
  ListMusic,
  Upload,
  UsersRound,
  Music,
  MessageSquareQuote,
  UserStar,
  LockKeyhole
} from "lucide-react";
import { useTranslation } from "react-i18next";


export default function Sidebar() {
  const {t} = useTranslation();
  const navigate = useNavigate();
  const user = useStore((s) => s.user);
  const logout = useStore((state) => state.logout);
  const currentRoute = useStore((s) => s.currentRoute);

  const isAdmin =
    user?.typeOfUser === "administrator" || user?.typeOfUser === "admin";

  const handleHomeClick = () => {
    if (!user) return;

    if (isAdmin) {

      navigate("/search");
    } else {
      navigate(`/user/${user?.typeOfUser}/${user.id}`);
    }
  };

  return (
    <div className="glass-sidebar">
      <div className="sidebar-buttons">
        <button
          className="glass-button"
          onClick={handleHomeClick}
          title={isAdmin ? t("Admin Home") : t("My Profile")}
        >
          <Home
            className={currentRoute?.includes(`/user/${user?.typeOfUser}/${user?.id}`) ? "active-icon" : ""}
          />
        </button>
        {user?.typeOfUser === "administrator" && (
        <button className="glass-button" title={t("Create New Admins")} onClick={() => navigate("/create-admin")}>
          <UserStar className={currentRoute?.includes("/create-admin") ? "active-icon" : ""}/>
        </button>
        )}
        
        {user?.typeOfUser === "standard" && (
          <button
            className="glass-button"
            onClick={() => navigate("/catalog/liked-songs")}
            title={t("Liked Songs")}
          >
            <Music
              className={
                currentRoute === "/catalog/liked-songs" ? "active-icon" : ""
              }
            />
          </button>
        )}

        {user?.typeOfUser === "standard" && (
          <button
            className="glass-button"
            onClick={() => navigate("/playlists")}
            title={t("My Playlists")}
          >
            <ListMusic
              className={currentRoute === "/playlists" ? "active-icon" : ""}
            />
          </button>
        )}

        {user?.typeOfUser === "standard" && (
          <button
            className="glass-button"
            onClick={() => navigate("/liked-albums")}
            title={t("Liked Albums")}
          >
            <DiscAlbum
              className={currentRoute === "/liked-albums" ? "active-icon" : ""}
            />
          </button>
        )}

        {user?.typeOfUser === "artist" && (
          <>
            <button
              className="glass-button"
              onClick={() => navigate("/upload")}
              title={t("Upload Album")}
            >
              <Upload
                className={currentRoute === "/upload" ? "active-icon" : ""}
              />
            </button>
            <button className="glass-button" title={t("Send Notification to Fans")} onClick={() => navigate("/send-notification")}>
              <MessageSquareQuote />
            </button>
          </>
        )}

        {user?.typeOfUser === "standard" && (
          <button
            className="glass-button"
            onClick={() => navigate("/friends")}
            title={t("Friends")}
          >
            <UsersRound
              className={currentRoute === "/friends" ? "active-icon" : ""}
            />
          </button>
        )}

                        <button
          className="glass-button"
     onClick={() => navigate("/change-password")}
          title={t("Change Password")}
        >
          <LockKeyhole className={currentRoute === "/change-password" ? "active-icon" : ""} />
        </button>
        

        <button
          className="glass-button"
          onClick={async () => {
            await logout();
            navigate("/");
          }}
          title={t("Log Out")}
        >
          <LogOut className={currentRoute === "/" ? "active-icon" : ""} />
        </button>

        
      </div>
    </div>
  );
}
