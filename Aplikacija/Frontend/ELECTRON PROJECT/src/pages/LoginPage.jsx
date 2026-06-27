import { createRoot } from 'react-dom/client';
import LoginField from '../components/LoginField';
import login from "../assets/login-wallpaper.jpg";
import { Preview } from 'shaders/react'
import NetBackground from '../components/visual/NetBackground';
import { MeshGradient } from '@paper-design/shaders-react';


const LoginPage = () => {
  return (
  <>
  <div>
  <MeshGradient
    style={{
    width: "100vw",
    height: "100vh",
    position: "fixed",
    inset: 0
  }}
    width={1280}
  height={720}
  colors={["#0b1d41", "#1120ac", "#000000", "#0d0d2b"]}
  distortion={0.79}
  swirl={0.3}
  grainMixer={0}
  grainOverlay={0}
  speed={0.52}
  scale={1.32}
/>

  <>gurt: yo, yo: sybau</>
  <div className = "app-title">MUSIC RECOMMENDER</div>
  {/* <NetBackground/> */}
  <LoginField/>
  </div>
  </>
  );
}

export default LoginPage;