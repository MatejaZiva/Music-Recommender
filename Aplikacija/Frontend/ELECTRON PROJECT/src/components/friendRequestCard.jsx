import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useImageUrl } from "../utils/useImageUrl";

export default function FriendRequestCard({ user, closeMenu }) {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const imgSrc = useImageUrl(user?.pictureLocation); 

  const handleNavigate = () => {
    navigate(`/user/standard/${user.id}`);
    if (closeMenu) closeMenu(); 
  };

  return (
    <button 
      onClick={handleNavigate} 
      className="menu-item glass-button !flex !items-center !justify-start !gap-3 !p-2 !h-auto w-full text-left"
    >
      <div 
        className="bg-gray-700/50 shrink-0 border border-white/10"
        style={{ 
          width: "40px", 
          height: "40px", 
          minWidth: "40px", 
          minHeight: "40px", 
          borderRadius: "50%", 
          overflow: "hidden" 
        }}
      >
        <img
          src={imgSrc}
          alt={user?.name}
          style={{ width: "100%", height: "100%", objectFit: "cover" }}
        />
      </div>

      <div className="flex flex-col text-sm leading-tight overflow-hidden">
        <span className="text-gray-300">
          <span className="font-bold text-white mr-1">{user?.name}</span>
          {t("ti je poslao/la zahtev")}
        </span>
      </div>
    </button>
  );
}