import React from 'react'
import '../styles/index.css'
import useStore from '../store/store' // 1. Uvezi store
import Register from '../pages/RegisterPage'
import { useNavigate } from "react-router-dom"
import User from '../models/User'
import { loginUser } from '../api/login'
import { createUserFromJson } from '../services/userService'
import LiquidGlass from '@nkzw/liquid-glass';


export default function LoginField() {
const navigate = useNavigate();
const setUser = useStore((s) => s.setUser);



 const handleSubmit = async (e) => {
  console.log("SUBMIT FIRED");
    e.preventDefault();

  const data = {
    username: e.target.username.value,
    password: e.target.password.value,
  }

  const result = await loginUser(data);
  console.log("Ovo je rezultat=" + result);
    console.log("AFTER LOGIN COOKIE:", document.cookie);
  switch(result.status)
  {
      case 200:
      {
          const user = createUserFromJson(result.data);
          setUser(user, result.data.token);
          console.log(user);
          console.log("LOGIN RESPONSE:", result.data);
          navigate("/player");
          break;
      }

      case 404:
          alert("Username or password is wrong!");
          break;

      case 500:
          alert("Server error");
          break;
          
  }

};




  return (
    <>
    <LiquidGlass style={{ position: 'fixed', top: '50%', left: '50%' }} cornerRadius={0.1}>
    <div className="login-field">
       <form onSubmit = {handleSubmit} id="login_form">
       <label htmlfor="username">Username: </label>
       <input type="text" id="username" name="username"></input>
       <label htmlfor="password">Password: </label>
       <input type="password" id="password" name="password"></input>
       <input type="submit" value = "Login"></input>
       </form>
    </div>
    </LiquidGlass>
    <button className='glass-button'
    style={{ position: 'fixed', top: '80%', left: '50%', transform: "translateX(-50%)"}}
     onClick ={() => navigate("/player")}>Register</button>
    </>
  )
}
