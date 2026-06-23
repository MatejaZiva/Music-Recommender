import React from 'react'
import { useRef } from 'react';
import { useEffect } from 'react'
import useStore from '../../store/store'
import '../../styles/index.css'
import { useNavigate } from "react-router-dom"
import Login from '../../pages/LoginPage';


export default function Sidebar() {
const navigate = useNavigate();
const logout = useStore(state => state.logout)
  return (
    <div className="sidebar-container">
      <button>Profile</button>
      <button onClick={() => navigate("/player")}>Home</button>
      <button onClick={async () => {
            await logout();
            navigate("/");
          }}>Logout</button>
      <button onClick={() => navigate("/playlists")}>Playlists</button>
      <button onClick={() => navigate("/albums")}>Albums</button>
      <button onClick ={() => navigate("/upload")}>Upload</button>
      <button>Friends</button>
      
    </div>
  );
}


