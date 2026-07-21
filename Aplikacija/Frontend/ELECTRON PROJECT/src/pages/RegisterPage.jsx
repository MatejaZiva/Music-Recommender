import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import useMessageStore from "../store/messageStore";
import {
  registerUser,
  confirmVerificationCode,
  resendVerificationCode,
} from "../api/userApi"; 
import "../styles/index.css";
import { MeshGradient } from "@paper-design/shaders-react";

export default function RegisterPage() {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const showMessage = useMessageStore((s) => s.showMessage);

  // Stanja za kontrolu prikaza i čuvanje emaila
  const [step, setStep] = useState(1);
  const [email, setEmail] = useState("");

  // ==========================================
  // KORAK 1: Slanje podataka za registraciju
  // ==========================================
  const handleRegisterSubmit = async (e) => {
    e.preventDefault();

    const name = e.target.name.value;
    const username = e.target.username.value;
    const password = e.target.password.value;
    const confirmPassword = e.target.confirmPassword.value;
    const typeOfUser = e.target.typeOfUser.value;

    if (name.length < 3) {
      showMessage(t("Name has to have at least 3 characters"), "error");
      return;
    }

    if (!username.includes("@")) {
      showMessage(t("Please enter a valid email address"), "error");
      return;
    }

    if (password !== confirmPassword) {
      showMessage(t("Passwords do not match"), "error");
      return;
    }

    const data = {
      username: username,
      password: password,
      typeOfUser: typeOfUser,
      name: name,
    };

    try {
      const response = await registerUser(data);

      // ISPRAVKA: Dodato .status kako bi upoređivao broj, a ne objekat!
      switch (response.status) { 
        case 201:
        case 200: // Dodat i 200 za svaki slučaj ako backend vrati OK umesto Created
          showMessage(t("Success! Code sent to your email."), "success");
          setEmail(username); // Čuvamo email za sledeći korak
          setStep(2); // OVO CE SADA RADITI I PREBACITI NA KORAK 2
          break;
        case 400:
          showMessage(t("Username must be a valid email address"), "error");
          break;
        case 409:
          showMessage(t("Email already exists"), "error");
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

  // ==========================================
  // KORAK 2: Slanje potvrdnog koda
  // ==========================================
  const handleConfirmSubmit = async (e) => {
    e.preventDefault();
    const code = e.target.code.value;

    try {
      const response = await confirmVerificationCode(code, email, "registration");

      // ISPRAVKA: Ovde takođe mora response.status
      if (response.status === 200 || response.status === 204) {
        showMessage(t("Account verified successfully! You can now log in."), "success");
        navigate("/"); // Sve je prošlo, šaljemo na login
      } else if (response.status === 400) {
        showMessage(t("Invalid or expired code"), "error");
      } else {
        showMessage(t("Verification failed"), "error");
      }
    } catch (error) {
      console.error("Greška pri potvrdi koda:", error);
      showMessage(t("Network error, please try again"), "error");
    }
  };

  // ==========================================
  // DODATNO: Ponovno slanje koda
  // ==========================================
  const handleResendCode = async () => {
    try {
      const response = await resendVerificationCode(email, "registration");
      
      // ISPRAVKA: I ovde response.status
      if (response.status === 200 || response.status === 201) {
        showMessage(t("A new code has been sent to your email!"), "success");
      } else {
        showMessage(t("Failed to resend code"), "error");
      }
    } catch (error) {
      console.error("Greška pri ponovnom slanju koda:", error);
      showMessage(t("Network error, please try again"), "error");
    }
  };

  return (
    <>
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

      <div className="login-field">
        <div className="main-content-general">
          {step === 1 ? (
            /* --- PRIKAZ FORME ZA REGISTRACIJU --- */
            <form onSubmit={handleRegisterSubmit} id="login_form">
              <h1>{t("Register: ")}</h1>

              <label htmlFor="name">{t("Name: ")}</label>
              <input type="text" id="name" name="name" required />

              <label htmlFor="username">{t("Email: ")}</label>
              <input type="email" id="username" name="username" required />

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

              <input className="glass-button" type="submit" value={t("Register")} />
            </form>
          ) : (
            /* --- PRIKAZ FORME ZA VERIFIKACIJU KODA --- */
            <form onSubmit={handleConfirmSubmit} id="confirm_form">
              <h1>{t("Verify Account")}</h1>
              <p style={{ marginBottom: "15px", fontSize: "14px", opacity: 0.8 }}>
                {t("We sent a verification code to:")} <br />
                <strong>{email}</strong>
              </p>

              <label htmlFor="code">{t("Verification Code:")}</label>
              <input type="text" id="code" name="code" required placeholder="Enter code" />

              <input className="glass-button" type="submit" value={t("Verify")} />

              <button
                type="button"
                className="glass-button"
                style={{ marginTop: "10px", background: "transparent", border: "1px solid rgba(255,255,255,0.3)" }}
                onClick={handleResendCode}
              >
                {t("Resend Code")}
              </button>
            </form>
          )}

          <button
            className="glass-button"
            style={{ marginTop: "15px" }}
            onClick={() => navigate("/")}
          >
            {t("Back to Login")}
          </button>
        </div>
      </div>
    </>
  );
}