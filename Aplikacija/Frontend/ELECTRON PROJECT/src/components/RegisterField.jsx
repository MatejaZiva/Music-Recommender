import React from 'react'
import '../styles/index.css'
import { useNavigate } from "react-router-dom"
import { registerUser } from '../api/registration'



export default function RegisterField() {
const navigate = useNavigate();

const handleSubmit = async (e) => {
  e.preventDefault();

  const password = e.target.password.value;
  const confirmPassword = e.target.confirmPassword.value;

  if (password !== confirmPassword) 
  {
    alert("Passwords do not match");
    return;
  }

 const data = {
  username: e.target.username.value,
  password: password,
  typeOfUser: e.target.typeOfUser.value,
  name: e.target.name.value,
};
  ("LOG ~ handleSubmit ~ data:", data)
  ("LOG ~ handleSubmit ~ data:", data)
  const response = await registerUser(data);
  switch(response)
  {
    case 201: navigate("/");
      break;
    case 409: alert("Username already exists");
      break;
    case 500: alert("Server error, please try later");
      break;
    default: alert("Unknown error, we're sorry");
      break;
  }
  
}



  return (
    <div className="login-field">
        <>
        <form onSubmit = {handleSubmit} id="login_form">
          <h1>Register:</h1>
          <label>Email</label>
          <input/>
          <label htmlfor="name">Name: </label>
          <input type ="text" id="name" name="name"/>
          <label htmlfor="username">Username: </label>
          <input type ="text" id="username" name="username"/>
          <label htmlfor="password">Password:</label>
          <input type ="password" id="password" name="password" />
          <label htmlfor="confirmPassword">Confirm password: </label>
          <input type ="password" id="confirmPassword" name="confirmPassword" />
         <label>What type of user are you? </label>
          <label>
            <input type="radio" name="typeOfUser" value="standard" defaultChecked />
            Standard
          </label>
          <label>
            <input type="radio" name="typeOfUser" value="artist" />
            Artist
          </label>
          <input type="submit" value = "Register"></input>
        </form>
        <button className="glass-button" onClick ={() => navigate("/")}>Back</button>
        </>
    </div>
  )
}
