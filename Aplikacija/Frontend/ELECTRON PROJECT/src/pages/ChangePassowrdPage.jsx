import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { changeAuthenticatedPassword } from "../api/userApi";
import useMessageStore from "../store/messageStore";
import { useTranslation } from "react-i18next";
import { MeshGradient } from "@paper-design/shaders-react";
import "../styles/index.css";

export default function ChangePasswordPage() {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const showMessage = useMessageStore((s) => s.showMessage);

  const [loading, setLoading] = useState(false);

  const handleChangePassword = async (e) => {
    e.preventDefault();
    
    const oldPassword = e.target.oldPassword.value;
    const newPassword = e.target.newPassword.value;
    const confirmPassword = e.target.confirmPassword.value;

    if (newPassword !== confirmPassword) {
      showMessage(t("New passwords do not match"), "error");
      return;
    }


    setLoading(true);
    try {
      const response = await changeAuthenticatedPassword(oldPassword, newPassword);

      if (response.ok || response.status === 200 || response.status === 204) {
        showMessage(t("Password changed successfully!"), "success");
        navigate(-1); // Vraća korisnika nazad pošto je već ulogovan
      } else if (response.status === 401 || response.status === 403 || response.status === 400) {
        showMessage(t("Incorrect old password"), "error");
      } else {
        showMessage(t("Failed to change password"), "error");
      }
    } catch (error) {
      console.error("Greška pri promeni lozinke:", error);
      showMessage(t("Network error, please try again"), "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div className="login-field">

<form id="login_form" onSubmit={handleChangePassword}>            <h1>{t("Change Password")}</h1>
            <p style={{ marginBottom: "15px", fontSize: "14px", opacity: 0.8 }}>
              {t("Enter your current password and your new password to update it.")}
            </p>

            <label htmlFor="oldPassword">{t("Current Password:")}</label>
            <input 
              type="password" 
              id="oldPassword" 
              name="oldPassword" 
              required 
              placeholder={t("Enter current password")} 
            />

            <label htmlFor="newPassword">{t("New Password:")}</label>
            <input 
              type="password" 
              id="newPassword" 
              name="newPassword" 
              required 
              placeholder={t("Enter new password")} 
            />

            <label htmlFor="confirmPassword">{t("Confirm New Password:")}</label>
            <input 
              type="password" 
              id="confirmPassword" 
              name="confirmPassword" 
              required 
              placeholder={t("Confirm new password")} 
            />

            <input
              className="glass-button"
              type="submit"
              value={loading ? t("Changing...") : t("Change Password")}
              disabled={loading}
            />
          </form>

          <button
            className="glass-button"
            onClick={() => navigate(-1)}
            disabled={loading}
          >
            {t("Back")}
          </button>
      
      </div>
    </>
  );
}