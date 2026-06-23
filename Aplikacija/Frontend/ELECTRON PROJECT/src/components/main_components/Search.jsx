import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
const MAX_LEN = 50; // Maximum length of the input string

export default function Search() {
  const navigate = useNavigate();
  const [params] = useSearchParams();

  const [input, setInput] = useState(params.get("name") || "");

  //HANDLE CLICK OUTSIDE
  useEffect(() => {
  const handleClickOutside = (e) => {
    if (
      menuRef.current &&
      !menuRef.current.contains(e.target)
    ) {
      setOpen(false);
    }
  };

  document.addEventListener("click", handleClickOutside);

  return () => {
    document.removeEventListener("click", handleClickOutside);
  };
}, []);

  useEffect(() => {
    const timeout = setTimeout(() => {
        if (input.trim().length >= 3) {
            navigate(`/search?name=${encodeURIComponent(input)}`);
        }
    }, 400);
    return () => clearTimeout(timeout);
  }, [input, navigate]);

  return (
    <div className="topnav">
      <input
        value={input}
        onChange={(e) => setInput(e.target.value)}
        placeholder="Search..."
      />
      <button className="right">Notifications: 0</button>
    </div>
  );
}