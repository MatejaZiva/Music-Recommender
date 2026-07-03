import React from "react";
import { useRef } from "react";
import { useEffect } from "react";
import useStore from "../../store/store";
import "../../styles/index.css";
import { useNavigate } from "react-router-dom";
import { Home, LogOut, DiscAlbum, ListMusic, Upload, UsersRound, TestTube, Music } from "lucide-react";

export default function Sidebar() {
  const navigate = useNavigate();
  const user = useStore((s) => s.user);
  const logout = useStore((state) => state.logout);
  const currentRoute = useStore((s) => s.currentRoute);

  return (
    <div className="glass-sidebar">
      <div className="sidebar-buttons">
        
        <button
          className="glass-button"
          onClick={() => navigate(`/user/${user?.typeOfUser}/${user?.id}`)}
          title="My Profile"
        >
          <Home />
        </button>

        {user?.typeOfUser === "standard" && (
          <button
            className="glass-button"
            onClick={() => navigate("/catalog/liked-songs")}
            title="Liked Songs"
          >
            <Music
              className={currentRoute === "/catalog/liked-songs" ? "active-icon" : ""}
            />
          </button>
        )}

        {user?.typeOfUser === "standard" && (
          <button
            className="glass-button"
            onClick={() => navigate("/playlists")}
            title="My Playlists"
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
            title="Liked Albums"
          >
            <DiscAlbum
              className={currentRoute === "/albums" ? "active-icon" : ""}
            />
          </button>
        )}

        {user?.typeOfUser === "artist" && (
          <button
            className="glass-button"
            onClick={() => navigate("/upload")}
            title="Upload Album"
          >
            <Upload
              className={currentRoute === "/upload" ? "active-icon" : ""}
            />
          </button>
        )}

        {user?.typeOfUser === "standard" && (
          <button
            className="glass-button"
            onClick={() => navigate("/friends")}
            title="Friends"
          >
            <UsersRound
              className={currentRoute === "/friends" ? "active-icon" : ""}
            />
          </button>
        )}
        <button
          className="glass-button"
          onClick={() => navigate("/dev/user-test")}
        >
          <TestTube />
        </button>

        <button
          className="glass-button"
          onClick={async () => {
            await logout();
            navigate("/");
          }}
          title="Log Out"
        >
          <LogOut className={currentRoute === "/" ? "active-icon" : ""} />
        </button>
      </div>
    </div>
  );
}