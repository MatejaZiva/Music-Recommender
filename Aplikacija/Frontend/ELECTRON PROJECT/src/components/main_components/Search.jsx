import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";

export default function Search() {
  const navigate = useNavigate();
  const [params] = useSearchParams();

  const [input, setInput] = useState(params.get("name") || "");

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
    </div>
  );
}