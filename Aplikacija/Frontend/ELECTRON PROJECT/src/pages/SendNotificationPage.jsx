import React, { useState } from "react";
import "../styles/index.css";
import { useNavigate } from "react-router-dom";
import useMessageStore from "../store/messageStore";
import { useTranslation } from "react-i18next";

import { insertCustomNotification } from "../api/notificationApi"; 

const SendNotificationPage = () => {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const showMessage = useMessageStore((s) => s.showMessage);

  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (message.trim().length === 0) {
      showMessage(t("Message cannot be empty"), "error");
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await insertCustomNotification({ data: message });
      
      if (response.status === 201) {
        showMessage(t("Notification sent successfully!"), "success");
        navigate(-1); 
      } else if (response.status === 200) {
        showMessage(t("Notification saved, but you currently have no followers."), "info"); 
        navigate(-1); 
      } else {
        showMessage(t("Failed to send notification"), "error");
      }
    } catch (err) {
      console.error("Greška pri slanju notifikacije:", err);
      showMessage(t("Server error, please try later"), "error");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div style={{ padding: "40px", maxWidth: "600px", margin: "0 auto", display: "flex", flexDirection: "column", gap: "20px" }}>
      <h1 style={{ color: "white", marginBottom: "10px" }}>
        {t("Send your followers a notification:")}
      </h1>

      <form onSubmit={handleSubmit} id="notification_form" style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
        
        <textarea
          className="glass-textarea"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder={t("Write your announcement here... (e.g., I have a concert on Friday!)")}
          rows="6"
          maxLength={500}
          disabled={isSubmitting}
          style={{ 
            width: "100%", 
            padding: "15px", 
            fontSize: "1rem", 
            resize: "vertical", 
            minHeight: "120px",
            opacity: isSubmitting ? 0.6 : 1 
          }}
        />

        <div style={{ display: "flex", gap: "15px", marginTop: "10px" }}>
          <button
            className="glass-button"
            type="submit"
            disabled={isSubmitting}
            style={{ flex: 1, opacity: isSubmitting ? 0.6 : 1 }}
          >
            {isSubmitting ? t("Sending...") : t("Send")}
          </button>

          <button
            type="button" 
            className="glass-button"
            onClick={() => navigate(-1)}
            disabled={isSubmitting}
            style={{ flex: 1, backgroundColor: "rgba(255, 255, 255, 0.05)", opacity: isSubmitting ? 0.6 : 1 }} 
          >
            {t("Back")}
          </button>
        </div>

      </form>
    </div>
  );
};

export default SendNotificationPage;