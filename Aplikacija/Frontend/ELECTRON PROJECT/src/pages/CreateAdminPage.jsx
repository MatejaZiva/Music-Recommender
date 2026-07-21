import React, { use } from "react";
import "../styles/index.css";
import { useNavigate } from "react-router-dom";
import { registerUser } from "../api/registration";
import useMessageStore from "../store/messageStore";
import { createAdmin } from "../api/adminApi";
import { useTranslation } from "react-i18next";

const CreateAdminPage = () => {
  const navigate = useNavigate();
  
  const {t} = useTranslation();
  const showMessage = useMessageStore((s) => s.showMessage);

  const handleSubmit = async (e) => {
    e.preventDefault();

    const password = e.target.password.value;
    const confirmPassword = e.target.confirmPassword.value;
    const username = e.target.username.value;

    if (username.length < 3) {
      showMessage("Username has to have at least 3 characters", "error");
      return;
    }

    if (password !== confirmPassword) {
      showMessage("Passwords do not match", "error");
      return;
    }

    const data = {
      username: e.target.username.value,
      password: password,
    };
    const response = await createAdmin(data);
    switch (response) {
      case 201:
        showMessage(t("You have successfully created a new admin!"), "success");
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
  };

  return (
    <>
      <div style={{}}>
        <form onSubmit={handleSubmit} id="login_form">
          <h1>{t("Create a new Admin:")}</h1>
          <label htmlFor="username">{t("Username: ")}</label>
          <input type="text" id="username" name="username" />
          <label htmlFor="password">{t("Password: ")}</label>
          <input type="password" id="password" name="password" />
          <label htmlFor="confirmPassword">{t("Confirm password: ")}</label>
          <input type="password" id="confirmPassword" name="confirmPassword" />

          <input
            className="glass-button"
            type="submit"
            value="Register"
          ></input>
        </form>
        <button
          className="glass-button"
          onClick={() => {
            navigate(-1);
          }}
        >
          {t("Back")}
        </button>
      </div>
    </>
  );
};

export default CreateAdminPage;
