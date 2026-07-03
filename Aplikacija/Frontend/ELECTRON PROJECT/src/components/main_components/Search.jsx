import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import  useStore  from "../../store/store";
import { SearchIcon } from "lucide-react";
import { Globe } from "lucide-react";
import { Bell } from "lucide-react";
import { BellDot } from "lucide-react";
import { Users } from "lucide-react";
import {useLocation} from "react-router-dom"
import FriendRequestList from "../friendRequestList";
import useFriendStore from "../../store/usefriendStore";


const MAX_LEN = 50; // Maximum length of the input string

export default function Search() {
  const navigate = useNavigate();
  const location = useLocation();
  const [params] = useSearchParams();
  const [focused, setFocused] = useState(false);

  const [input, setInput] = useState(params.get("name") || "");
  const user = useStore((s) => s.user)
  const currentRoute = useFriendStore((s) => s.currentRoute)
  const setLastSeenFriendRequestCount = useFriendStore(
    (s) => s.setLastSeenFriendRequestCount
  );
  const friendRequests = useFriendStore((s) => s.friendRequests);
  const lastSeen = useFriendStore(s => s.lastSeenFriendRequestCount) ?? 0;
  const [openFriendRequests, setOpenFriendRequests] = useState(false);
  const hasNew = friendRequests.length > lastSeen;
  //HANDLE CLICK OUTSIDE
//   useEffect(() => {
//   const handleClickOutside = (e) => {
//     if (
//       menuRef.current &&
//       !menuRef.current.contains(e.target)
//     ) {
//       setOpen(false);
//     }
//   };

//   document.addEventListener("click", handleClickOutside);

//   return () => {
//     document.removeEventListener("click", handleClickOutside);
//   };
// }, []);

  useEffect(() => {
  if (openFriendRequests) {
    setLastSeenFriendRequestCount(friendRequests.length);
  }
}, [openFriendRequests, friendRequests.length]);

  useEffect(() => {
    if (!focused) return;
    const timeout = setTimeout(() => {
        if (input.trim().length >= 3 && focused) {
            navigate(`/search?name=${encodeURIComponent(input)}`, {replace: true});
        }
     
    }, 400);
    return () => clearTimeout(timeout);
  }, [input, navigate]);


  return (
    <div className="topnav">
      <button className="glass-button left" ><Globe/></button>
      <input
        value={input}
        onChange={(e) => setInput(e.target.value)}
        placeholder="Search..."
        onFocus={() => setFocused(true)}
        onBlur={() => {setFocused(false); setInput("")}}
      />
      <div className="glass-button">
        <SearchIcon className={`${currentRoute==="/search" ? "active-icon" : ""}`}/>
      </div>
      <button className="right glass-button">
        <Bell/>
      </button>

      {user?.typeOfUser === "standard" && (
        <button className ="glass-button" 
        onClick={() => {
  setOpenFriendRequests(prev => !prev);
}}>
          <Users className={hasNew ? "active-icon" : ""} /></button>
      )}
      {openFriendRequests && (
  <FriendRequestList closeMenu={() => setOpenFriendRequests(false)} />
)}
    </div>
  );
}