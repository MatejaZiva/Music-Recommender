import React, { useState } from "react";
import "../styles/index.css";
import useStore from "../store/store"; // 1. Uvezi store
import Register from "../pages/RegisterPage";
import { useNavigate } from "react-router-dom";
import User from "../models/User";
import { loginUser } from "../api/login";
import { createUserFromJson } from "../services/userService";
import LiquidGlass from "@nkzw/liquid-glass";
import { io } from "socket.io-client";
import { useTranslation } from "react-i18next";
import useMessageStore from "../store/messageStore";
import prettyMs from "pretty-ms";


export default function LoginField() {
  const navigate = useNavigate();
  const setUser = useStore((s) => s.setUser);
  const user = useStore((s) => s.user)
  const [error, setError] = useState("");
  const showMessage = useMessageStore((s) => s.showMessage);
  
  
  const {t} = useTranslation();
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    const data = {
      username: e.target.username.value,
      password: e.target.password.value,
    };

    const result = await loginUser(data);
    switch (result.status) {
      case 200: {
        const user = createUserFromJson(result.data);
        setUser(user, result.data.token);
        if (user?.typeOfUser === "administrator")
        {
          navigate('/player')
          return;
        }
              navigate(`/user/${user?.typeOfUser}/${user.id}`);

        break;
      }

      case 404:
        setError(t("Username or password is wrong!"));
        break;

      case 500:
        setError(t("Server error"));
        break;
      case 403:
  showMessage(
    `${t("Your account has been banned for")} ${prettyMs(result.data.duration, {
      verbose: true
    })}`,
    "error"
  );
  break;
    }
  };

  return (
    <>
      <div
        className="main-content-general"
        style={{ position: "fixed", top: "50%", left: "50%",   transform: "translate(-50%, -50%)",     width: "fit-content",
    height: "fit-content"}}
        borderRadius={40}
      >
        <div className="login-field">
          <form onSubmit={handleSubmit} id="login_form">
            <label htmlFor="username">{t("Username: ")}</label>
            <input type="text" id="username" name="username"></input>
            <label htmlFor="password">{t("Password: ")}</label>
            <input type="password" id="password" name="password"></input>
            {error && <div className="login-error">{error}</div>}
            <input className="glass-button" type="submit" value="Login"></input>
            <button className="glass-button" onClick={() => navigate("/forgot-password")}>{t("Forgot Password?")}</button>
          </form>
        </div>
      </div>
      <button
        className="glass-button"
        style={{
          position: "fixed",
          top: "80%",
          left: "50%",
          transform: "translateX(-50%)",
        }}
        onClick={() => navigate("/register")}
      >
        {t("Register")}
      </button>
    </>
  );
}
