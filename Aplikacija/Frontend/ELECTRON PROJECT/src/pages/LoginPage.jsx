import { createRoot } from 'react-dom/client';
import LoginField from '../components/LoginField';
import login from "../assets/login-wallpaper.jpg";

const LoginPage = () => {
  return (
  <>
  <div
  style={{
    minHeight: "100vh",
    backgroundImage: `linear-gradient(rgba(0,0,0,0.6), rgba(0,0,0,0.6)), url(${login})`,
    backgroundSize: "cover",
    backgroundPosition: "center",
  }}>

  <>gurt: yo, yo: sybau</>
  <div class = "app-title">MUSIC RECOMMENDER</div>
  <LoginField/>
  </div>
  </>
  );
}

export default LoginPage;