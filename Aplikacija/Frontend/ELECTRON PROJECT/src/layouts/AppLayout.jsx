import Sidebar from "../components/main_components/Sidebar";
import Playback from "../components/main_components/Playback";
import Search from "../components/main_components/Search";
import Queue from "../components/main_components/Queue";
import { Outlet } from "react-router-dom";
import {useNavigate} from "react-router-dom";
import { useEffect } from "react";
import useStore from "../store/store";
import "../styles/index.css";

export default function AppLayout() {

const isAuthenticated = useStore(
  (s) => s.isAuthenticated
);

const navigate = useNavigate();

//!!!!! ALOOOOOOOO VRATI OVO OBAVEZNO NAKON TESTIRANJA !!!!!!!!!
// useEffect(() => {
//   if (!isAuthenticated) {
//     navigate("/");
//   }
// }, [isAuthenticated, navigate]);

  return (
    <div className="app-layout">
      <Sidebar />
      <Search />
      <Queue/>
      
      <div className="main-content">
        <Outlet />
      </div>

      <Playback />
    </div>
  );
}
