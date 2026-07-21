import React from "react";
import "../styles/index.css";
import { useNavigate } from "react-router-dom";
import { registerUser } from "../api/registration";
import useMessageStore from "../store/messageStore";
import { useTranslation } from "react-i18next";

export default function RegisterField() {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const showMessage = useMessageStore((s) => s.showMessage);

  const handleSubmit = async (e) => {
    e.preventDefault();

    const password = e.target.password.value;
    const confirmPassword = e.target.confirmPassword.value;
    const name = e.target.name.value;
    const username = e.target.username.value;

    if (name.length < 3) {
      showMessage(t("Name has to have at least 3 characters"), "error");
      return;
    }

    if (username.length < 3) {
      showMessage(t("Username has to have at least 3 characters"), "error");
      return;
    }

    if (password !== confirmPassword) {
      showMessage(t("Passwords do not match"), "error");
      return;
    }

    const data = {
      username: username,
      password: password,
      typeOfUser: e.target.typeOfUser.value,
      name: name,
    };

    try {
      const response = await registerUser(data);
      switch (response) {
        case 201:
          showMessage(t("You have been successfully registered!"), "success");
          navigate("/");
          break;
        case 409:
          showMessage(t("Username already exists"), "error");
          break;
        case 500:
          showMessage(t("Server error, please try later"), "error");
          break;
        default:
          showMessage(t("Unknown error, we're sorry"), "error");
          break;
      }
    } catch (error) {
      console.error("Greška pri registraciji:", error);
      showMessage(t("Network error or server unreachable"), "error");
    }
  };

  return (
    <div className="login-field">
      <div className="main-content-general">
        <form onSubmit={handleSubmit} id="login_form">
          <h1>{t("Register:")}</h1>
          <label>{t("Email")}</label>
          <input type="email" />
          
          <label htmlFor="name">{t("Name: ")}</label>
          <input type="text" id="name" name="name" required />
          
          <label htmlFor="username">{t("Username: ")}</label>
          <input type="text" id="username" name="username" required />
          
          <label htmlFor="password">{t("Password: ")}</label>
          <input type="password" id="password" name="password" required />
          
          <label htmlFor="confirmPassword">{t("Confirm password: ")}</label>
          <input
            type="password"
            id="confirmPassword"
            name="confirmPassword"
            required
          />
          
          <label>{t("What type of user are you? ")}</label>
          <div className="radio-group">
            <label className="radio-option">
              <input
                type="radio"
                name="typeOfUser"
                value="standard"
                defaultChecked
              />
              <span className="custom-radio"></span>
              {t("Standard")}
            </label>

            <label className="radio-option">
              <input type="radio" name="typeOfUser" value="artist" />
              <span className="custom-radio"></span>
              {t("Artist")}
            </label>
          </div>

          <input
            className="glass-button"
            type="submit"
            value={t("Register")}
          />
        </form>
        <button
          className="glass-button"
          onClick={() => {
            navigate("/");
          }}
        >
          {t("Back")}
        </button>
      </div>
    </div>
  );
}