import React, { useState } from 'react'
import '../styles/index.css'
import useStore from '../store/store' // 1. Uvezi store
import Register from '../pages/RegisterPage'
import { useNavigate } from "react-router-dom"
import User from '../models/User'
import { loginUser } from '../api/login'
import { createUserFromJson } from '../services/userService'
import LiquidGlass from '@nkzw/liquid-glass';
import { io } from 'socket.io-client'


export default function LoginField() {
const navigate = useNavigate();
const setUser = useStore((s) => s.setUser);
const [error, setError] = useState("");


 const handleSubmit = async (e) => {
  console.log("SUBMIT FIRED");
    e.preventDefault();
    setError("");
  const data = {
    username: e.target.username.value,
    password: e.target.password.value,
  }

  console.log("Nije vazno");
  const result = await loginUser(data);
  console.log("Ovo je rezultat=", result.data);
    console.log("AFTER LOGIN COOKIE:", document.cookie);
  switch(result.status)
  {
      case 200:
      {
          const user = createUserFromJson(result.data);
          setUser(user, result.data.token, );
          console.log(user);
          console.log("Splitovani token bez bearera: ", result.data.token.split(" ") [1]);
          console.log("LOGIN RESPONSE:", result.data);

          //****SOCKET****
          const socket = io(`https://192.168.1.30:3000`, {
            auth: {
              token: result.data.token.split(" ") [1]
            }
          })
          socket.emit("send-notification", "pusi picku care nigga i love u nigga u da goat nigga");
          //****SOCKET****

          navigate("/player");
          break;
      }

      case 404:
          setError("Username or password is wrong!");
          break;

      case 500:
          setError("Server error");
          break;
          
  }

};




  return (
    <>
    <LiquidGlass style={{ position: 'fixed', top: '50%', left: '50%' }} borderRadius={40}>
    <div className="login-field">
       <form onSubmit = {handleSubmit} id="login_form">
       <label htmlFor="username">Username: </label>
       <input type="text" id="username" name="username"></input>
       <label htmlFor="password">Password: </label>
       <input type="password" id="password" name="password"></input>
       {error && (
        <div className="login-error">
            {error}
            
        </div>
    )}
       <input type="submit" value = "Login"></input>
       </form>
    </div>
    </LiquidGlass>
    <button className='glass-button'
    style={{ position: 'fixed', top: '80%', left: '50%', transform: "translateX(-50%)"}}
     onClick ={() => navigate("/register")}>Register</button>
    </>
  )
}
