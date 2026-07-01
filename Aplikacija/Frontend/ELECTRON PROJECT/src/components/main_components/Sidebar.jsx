import React from "react";
import { useRef } from "react";
import { useEffect } from "react";
import useStore from "../../store/store";
import "../../styles/index.css";
import { useNavigate } from "react-router-dom";
import Login from "../../pages/LoginPage";
import LiquidGlass from "@nkzw/liquid-glass";
import IconButton from "../IconButton";
// import home from '../../assets/icons/sidebar/home.svg'
// import { ReactComponent as HomeIcon } from "../../assets/icons/sidebar/home.svg";
import { Home, House } from "lucide-react";
import { LogOut } from "lucide-react";
import { DiscAlbum } from "lucide-react";
import { ListMusic } from "lucide-react";
import { Upload } from "lucide-react";
import { UsersRound } from "lucide-react";
import { UserRound } from "lucide-react";
import LiquidGlassButton from "../LiquidGlassButton";
import { div } from "three/src/nodes/math/OperatorNode.js";
import { TestTube, Disc, Music } from "lucide-react";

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
          onClick={() => navigate(`/user/${user.typeOfUser}/${user.id}`)}
          title="My Profile"
        >
          <Home />
        </button>

        {user?.typeOfUser === "standard" && (
          <button
            className="glass-button"
            onClick={() => navigate("/friends")}
            title="Liked Songs"
          >
            <Music
              className={`${currentRoute === "/friends" ? "active-icon" : ""}`}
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
              className={`${currentRoute === "/playlists" ? "active-icon" : ""}`}
            />
          </button>
        )}
        {user?.typeOfUser === "standard" && (
          <button
            className="glass-button"
            onClick={() => navigate("/albums")}
            title="Liked Albums"
          >
            <DiscAlbum
              className={`${currentRoute === "/albums" ? "active-icon" : ""}`}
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
              className={`${currentRoute === "/upload" ? "active-icon" : ""}`}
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
              className={`${currentRoute === "/friends" ? "active-icon" : ""}`}
            />
          </button>
        )}
        <button
          className="glass-button"
          onClick={() => navigate("/dev/user-test")}
        >
          <TestTube />
        </button>


        {/* <button
          className="glass-button"
          onClick={() => navigate("/player")}
          title="Home"
        >
          <Home
            className={`${currentRoute === "/player" ? "active-icon" : ""}`}
          />
        </button> */}
        <button
          className="glass-button"
          onClick={async () => {
            await logout();
            navigate("/");
          }}
          title="Log Out"
        >
          <LogOut className={`${currentRoute === "/" ? "active-icon" : ""}`} />
        </button>
      </div>
    </div>
  );
}
