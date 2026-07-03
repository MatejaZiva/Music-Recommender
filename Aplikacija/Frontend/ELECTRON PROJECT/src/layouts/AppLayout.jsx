import Sidebar from "../components/main_components/Sidebar";
import Playback from "../components/main_components/Playback";
import Search from "../components/main_components/Search";
import Queue from "../components/main_components/Queue";
import { Outlet } from "react-router-dom";
import { useNavigate } from "react-router-dom";
import { useEffect } from "react";
import useStore from "../store/store";
import useFriendStore from "../store/usefriendStore"; 
import "../styles/index.css";
import CoverContainer from "../components/main_components/CoverConteiner";
import BackButton from "../components/main_components/BackButton";
import { useLocation } from "react-router-dom";
import socket from "../socket/socket";
import { registerSocketListeners, unregisterSocketListeners } from "../services/socketService";
import { connectSocket, disconnectSocket } from "../services/socketConnectionService";
import { getFriendRequests } from "../api/friendApi";

export default function AppLayout() {

  const isAuthenticated = useStore((s) => s.isAuthenticated);
  const location = useLocation();
  const setCurrentRoute = useStore(s => s.setCurrentRoute);
  const navigate = useNavigate();

  useEffect(() => {
    if (!isAuthenticated) return;

    async function init() {
      ("⚙️ INIT START (AppLayout)");

      try {
        const res = await getFriendRequests();
        const requests = await res.json();
        ("✅ FETCH FINISHED. REQUESTS:", requests);

        useFriendStore.getState().setFriendRequests(requests);

        ("🔌 CONNECT SOCKET POZIV");
        connectSocket();
        registerSocketListeners();
      } catch (err) {
        console.error("❌ Greška u init AppLayout-a:", err);
      }
    }

    init(); 
  }, [isAuthenticated]);

  useEffect(() => {
      setCurrentRoute(location.pathname);
  }, [location.pathname]);


useEffect(() => {
    const handleBanned = async (data) => {
      ("🔴 Korisnik je banovan!", data);
      
      try {
        await useStore.getState().logout();
        
      } catch (err) {
        console.error("Greška pri automatskom logout-u nakon bana:", err);
      }

      alert("Vaš nalog je banovan od strane administratora!");

      navigate("/");
    };

    socket.on("banned", handleBanned);

    return () => {
      socket.off("banned", handleBanned);
    };
  }, [navigate]);

  return (
    <div className="app-layout">
      <Sidebar />
      <Search />
      <Queue/>
      <CoverContainer/>
      <BackButton/> 
      
      <div className="main-content">
        <Outlet />
      </div>

      <Playback />
    </div>
  );
}