import React from 'react'
import { useRef } from 'react';
import { useEffect } from 'react'
import useStore from '../../store/store'
import '../../styles/index.css'
import { useNavigate } from "react-router-dom"
import Login from '../../pages/LoginPage';
import LiquidGlass from '@nkzw/liquid-glass';
import IconButton from '../IconButton';
// import home from '../../assets/icons/sidebar/home.svg'
// import { ReactComponent as HomeIcon } from "../../assets/icons/sidebar/home.svg";
import { Home, House } from 'lucide-react';
import { LogOut } from 'lucide-react';
import { DiscAlbum } from 'lucide-react';
import { ListMusic } from 'lucide-react';
import { Upload } from 'lucide-react';
import { UsersRound } from 'lucide-react';
import { UserRound } from 'lucide-react';
import LiquidGlassButton from '../LiquidGlassButton';
import { div } from 'three/src/nodes/math/OperatorNode.js';


export default function Sidebar() {
const navigate = useNavigate();
const user = useStore((s) => s.user);
const logout = useStore(state => state.logout)
const currentRoute = useStore((s) => s.currentRoute)
  return (
    <div className='glass-sidebar'>
    <div className="sidebar-buttons">

<button className='glass-button' onClick={() => navigate("/playlists")}>
  <ListMusic className={`${currentRoute==="/playlists" ? "active-icon" : ""}`}/>
</button>

<button className='glass-button' onClick={() => navigate("/albums")}>
  <DiscAlbum className={`${currentRoute==="/albums" ? "active-icon" : ""}`}/>
</button>


{user?.typeOfUser === "artist" && (<button className='glass-button' onClick={() => navigate("/upload")}>
  <Upload className={`${currentRoute==="/upload" ? "active-icon" : ""}`}/>
</button>)}

<button className='glass-button' >
  <UsersRound/>
</button>
<button className='glass-button'>
  <UserRound/>
</button>

<button className='glass-button' onClick={() => navigate("/player")}>
  <Home className={`${currentRoute==="/player" ? "active-icon" : ""}`}/>
</button>
<button className='glass-button' onClick={async () => {
        await logout();
        navigate("/");
      }}>
  <LogOut className={`${currentRoute==="/" ? "active-icon" : ""}`}/>
</button>
</div>
      
      
    </div>

  );
}


