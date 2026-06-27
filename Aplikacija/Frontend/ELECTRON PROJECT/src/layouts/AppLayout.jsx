import Sidebar from "../components/main_components/Sidebar";
import Playback from "../components/main_components/Playback";
import Search from "../components/main_components/Search";
import Queue from "../components/main_components/Queue";
import { Outlet } from "react-router-dom";
import {useNavigate} from "react-router-dom";
import { useEffect } from "react";
import useStore from "../store/store";
import "../styles/index.css";
import CoverContainer from "../components/main_components/CoverConteiner";
import BackButton from "../components/main_components/BackButton";
import {useLocation } from "react-router-dom";
import socket from "../socket/socket";
import { registerSocketListeners, unregisterSocketListeners } from "../services/socketService";
import { connectSocket, disconnectSocket } from "../services/socketConnectionService";
import { getFriendRequests } from "../api/friendApi";
export default function AppLayout() {

const isAuthenticated = useStore(
  (s) => s.isAuthenticated
);
    const location = useLocation();
    const setCurrentRoute = useStore(s => s.setCurrentRoute);
const navigate = useNavigate();

useEffect(() => {
  if (!isAuthenticated) return;

  async function init() {
    console.log("INIT START");

    try {
      console.log("PRE FETCH");

      const res = await getFriendRequests();

      console.log("FETCH FINISHED", res);

      const requests = await res.json();

      console.log("REQUESTS", requests);

      useStore.getState().setFriendRequests(requests);

      console.log("CONNECT SOCKET");

      connectSocket();
      registerSocketListeners();
    } catch (err) {
      console.error(err);
    }
  }

  init(); 
}, [isAuthenticated]);

//!!!!! ALOOOOOOOO VRATI OVO OBAVEZNO NAKON TESTIRANJA !!!!!!!!!
// useEffect(() => {
//   if (!isAuthenticated) {
//     navigate("/");
//   }
// }, [isAuthenticated, navigate]);

    useEffect(() => {
        setCurrentRoute(location.pathname);
        console.log(location.pathname)
    }, [location.pathname]);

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
