import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { sendForgotPasswordMail, resetPasswordWithCode } from "../api/userApi";
import useMessageStore from "../store/messageStore";
import { useTranslation } from "react-i18next";
import { MeshGradient } from "@paper-design/shaders-react";
import "../styles/index.css";

export default function ForgotPasswordPage() {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const showMessage = useMessageStore((s) => s.showMessage);

  // Prati da li šaljemo zahtev za kod (step 1) ili kucamo novi password sa kodom (step 2)
  const [step, setStep] = useState(1);
  const [email, setEmail] = useState("");

  // Korak 1: Slanje zahteva za kod na mejl
  const handleRequestCode = async (e) => {
    e.preventDefault();
    const usernameInput = e.target.username.value;

    try {
      // Pretpostavljamo da tvoj bek vraća status kod (npr. 200 za uspeh)
      const response = await sendForgotPasswordMail(usernameInput);
      
      // Prilagodi status kod onome što tvoj kontroler sendMailForgotPassword vraća
      if (response.status === 200 || response.status === 201) {
        showMessage(t("Reset code has been sent to your email!"), "success");
        setEmail(usernameInput);
        setStep(2); // Prelazak na formu za unos koda i nove lozinke
      } else {
        showMessage(t("Email not found or error occurred"), "error");
      }
    } catch (error) {
      console.error("Greška pri slanju koda:", error);
      showMessage(t("Server error, please try again later"), "error");
    }
  };

  // Korak 2: Slanje koda iz mejla i nove lozinke
  const handleResetPassword = async (e) => {
    e.preventDefault();
    const code = e.target.code.value;
    const password = e.target.password.value;
    const confirmPassword = e.target.confirmPassword.value;

    if (password !== confirmPassword) {
      showMessage(t("Passwords do not match"), "error");
      return;
    }

    try {
      const response = await resetPasswordWithCode(code, email, password);

      if (response.status === 200 || response.status === 204) {
        showMessage(t("Password changed successfully!"), "success");
        navigate("/"); // Vraćanje na login
      } else if (response.status === 400) {
        showMessage(t("Invalid or expired code"), "error");
      } else {
        showMessage(t("Failed to reset password"), "error");
      }
    } catch (error) {
      console.error("Greška pri resetovanju lozinke:", error);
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
          /* KORAK 1: Unos email-a za slanje koda */
          <form id="login_form" onSubmit={handleRequestCode}>
            <h1>{t("Forgot Password")}</h1>
            <p style={{ marginBottom: "15px", fontSize: "14px", opacity: 0.8 }}>
              {t("Enter your email address and we will send you a temporary verification code.")}
            </p>
            
            <label htmlFor="username">{t("Email Address:")}</label>
            <input type="email" id="username" name="username" required />

            <input
              className="glass-button"
              type="submit"
              value={t("Send Code")}
            />
          </form>
        ) : (
          /* KORAK 2: Unos koda i postavljanje nove lozinke */
          <form id="login_form" onSubmit={handleResetPassword}>
            <h1>{t("Reset Password")}</h1>
            <p style={{ marginBottom: "15px", fontSize: "14px", opacity: 0.8 }}>
              {t("Enter the verification code sent to: ")} <strong>{email}</strong>
            </p>

            <label htmlFor="code">{t("Verification Code: ")}</label>
            <input type="text" id="code" name="code" required placeholder="Enter code" />

            <label htmlFor="password">{t("New Password: ")}</label>
            <input type="password" id="password" name="password" required />

            <label htmlFor="confirmPassword">{t("Confirm New Password: ")}</label>
            <input type="password" id="confirmPassword" name="confirmPassword" required />

            <input
              className="glass-button"
              type="submit"
              value={t("Change Password")}
            />
          </form>
        )}

        <button
          className="glass-button"
          onClick={() => {
            if (step === 2) {
              setStep(1); // Omogući vraćanje na unos mejla ako pogreše
            } else {
              navigate("/");
            }
          }}
        >
          {t("Back")}
        </button>
      </div>
    </div>
    </>
  );
}