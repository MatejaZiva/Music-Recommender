import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import useFriendStore from "../store/usefriendStore";
import { useTranslation } from "react-i18next";
import FriendRequestCard from "./FriendRequestCard";

export default function FriendRequestList({ closeMenu }) {
  const { t } = useTranslation();
  const requests = useFriendStore(s => s.friendRequests);
  const menuRef = useRef(null);
  const anchorRef = useRef(null);
  const [coords, setCoords] = useState({ top: -9999, left: -9999 });

  useEffect(() => {
    if (anchorRef.current) {
      const rect = anchorRef.current.parentElement.getBoundingClientRect();
      setCoords({ top: rect.bottom + 8, left: rect.left });
    }
  }, []);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        closeMenu();
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [closeMenu]);

  return (
    <>
      <span ref={anchorRef} style={{ display: "none", position: "absolute" }}></span>
      {createPortal(
        <div
          ref={menuRef}
          className="universal-menu glass"
          style={{
            position: "fixed",
            top: coords.top,
            left: coords.left,
            zIndex: 9999,
            minWidth: 300,
            padding: 8
          }}
        >
          <div className="flex justify-between items-center border-b border-gray-600/50 pb-2 mb-2 px-2">
            <h3 className="text-white font-semibold">{t("Zahtevi za prijateljstvo")}</h3>
            <button onClick={closeMenu} className="text-gray-400 hover:text-white text-sm">{t("Zatvori")}</button>
          </div>
          <div className="overflow-y-auto max-h-96 custom-scrollbar">
             {requests.map(user => <FriendRequestCard key={user?.id} user={user} closeMenu={closeMenu} />)}
          </div>
        </div>,
        document.body
      )}
    </>
  );
}