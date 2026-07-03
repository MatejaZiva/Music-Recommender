import { useEffect, useState, useRef } from "react";
import "../../styles/index.css";
import useStore from "../../store/store";
import {
  likeComment,
  postComment,
  deleteComment,
  getInitialComments,
  getMoreComments,
} from "../../api/commentApi";
import { useNavigate } from "react-router-dom";
import getImageUrl from "../../utils/getImageUrl";
import { Heart } from "lucide-react";

export default function SongComments({
  songId,
  comments: initialComments,
  timeStamp,
}) {
  console.log("🚀 ~ SongComments ~ songId:", songId);
  const navigate = useNavigate();
  const user = useStore((s) => s.user);

  const [comments, setComments] = useState(initialComments || []);
  const [newComment, setNewComment] = useState("");
  const [sortBy, setSortBy] = useState("newest");
  const [page, setPage] = useState(2);
  const [loadingMore, setLoadingMore] = useState(false);

  const isFirstRender = useRef(true);
  const initialLoadDone = useRef(false);

  // 1. Inicijalizacija state-a pri prvom renderu
  useEffect(() => {
    if (initialComments && isFirstRender.current) {
      setComments(initialComments);
      isFirstRender.current = false;
    }
  }, [initialComments]);

  // 2. Promena sortiranja
  useEffect(() => {
    if (!songId) return;

    if (!initialLoadDone.current) {
      initialLoadDone.current = true;
      return;
    }

    const fetchSorted = async () => {
      try {
        const data = await getInitialComments(songId, sortBy);
        setComments(data || []);
        setPage(2);
      } catch (err) {
        console.error("Greška pri dohvatanju sortiranih komentara:", err);
      }
    };

    fetchSorted();
  }, [sortBy, songId]);

  // 3. Dodavanje novog komentara
  // 3. DODAVANJE NOVOG KOMENTARA
  const handlePostComment = async () => {
    if (!newComment.trim()) return;

    const textToPost = newComment;
    setNewComment("");

    // 1. ODMAH ubacujemo privremeni komentar u UI (Munjevito brzo za korisnika)
    const tempId = `temp-${Date.now()}`;
    const tempComment = {
      id: tempId,
      comment: textToPost,
      name: user?.name || "Korisnik",
      userid: user?.id,
      pictureLocation: user?.cover || user?.pictureLocation,
      likeCounter: 0,
      isLiked: false,
      createdDate: new Date().toISOString(),
    };

    setComments((prev) =>
      sortBy === "newest" ? [tempComment, ...prev] : [...prev, tempComment],
    );

    try {
      // 2. Šaljemo komentar na backend
      await postComment(songId, { text: textToPost });

      // 3. Pošto backend ne vraća ID, povlačimo listu ponovo da dobijemo prave ID-jeve!
      // Dodajemo pauzu od 500ms da damo bazi vremena da upiše podatak i izbegnemo onaj 500 Error.
      setTimeout(async () => {
        try {
          const updatedData = await getInitialComments(songId, sortBy);
          if (updatedData && updatedData.length > 0) {
            // Zamenjujemo našu listu sa temp komentarima pravom listom sa backenda
            setComments(updatedData);
          }
        } catch (fetchErr) {
          console.error("Greška pri osvežavanju liste:", fetchErr);
        }
      }, 500);
    } catch (err) {
      console.error("Greška pri dodavanju komentara:", err);
      // Ako POST pukne, brišemo temp komentar iz UI-ja i vraćamo tekst u textarea
      setComments((prev) => prev.filter((c) => c.id !== tempId));
      setNewComment(textToPost);
    }
  };

  // 4. Dohvatanje dodatnih komentara (Paginacija)
  // 4. Dohvatanje dodatnih komentara (Paginacija)
  const handleLoadMore = async () => {
    if (comments.length === 0) return;

    const lastComment = comments[comments.length - 1];

    console.log("📦 Load more clicked");
    console.log("➡️ lastComment:", lastComment);
    console.log("➡️ sortBy:", sortBy);
    console.log("➡️ songId:", songId);

    setLoadingMore(true);

    try {
      // OVDJE UBACUJEMO timeStamp IZ PROPSA
      const newBatch = await getMoreComments(
        songId,
        sortBy,
        lastComment,
        timeStamp,
      );

      console.log("📥 newBatch response:", newBatch);

      if (newBatch && newBatch.length > 0) {
        console.log("✅ appending comments:", newBatch.length);
        setComments((prev) => [...prev, ...newBatch]);
      } else {
        console.log("⚠️ no new comments returned");
      }
    } catch (err) {
      console.error("❌ Greška pri učitavanju:", err);
    } finally {
      setLoadingMore(false);
    }
  };

  // 5. Lajkovanje
  const handleLike = async (commentId) => {
    // Provera ako korisnik pokuša da lajkuje pre nego što komentar dobije pravi ID sa backenda
    if (typeof commentId === "string" && commentId.startsWith("temp-")) {
      console.warn(
        "Komentar još uvek nema pravi ID u bazi. Sačekajte trenutak.",
      );
      return;
    }

    try {
      // Šaljemo zahtev bazi odmah
      await likeComment(commentId, songId);

      // Optimistički apdejt interfejsa
      setComments((prev) =>
        prev.map((c) => {
          if (c.id === commentId) {
            const currentLikes = parseInt(c.likeCounter) || 0;
            const newIsLiked = !c.isLiked;
            return {
              ...c,
              isLiked: newIsLiked,
              likeCounter: newIsLiked
                ? currentLikes + 1
                : Math.max(0, currentLikes - 1),
            };
          }
          return c;
        }),
      );
    } catch (err) {
      console.error("Greška pri lajkovanju:", err);
    }
  };

  // 6. Brisanje
  const handleDelete = async (commentId) => {
    if (typeof commentId === "string" && commentId.startsWith("temp-")) {
      // Brisanje samo iz lokalnog state-a ako komentar još nije ni upisan lepo u bazu
      setComments((prev) => prev.filter((c) => c.id !== commentId));
      return;
    }

    try {
      await deleteComment(commentId, songId);
      setComments((prev) => prev.filter((c) => c.id !== commentId));
    } catch (err) {
      console.error("Greška pri brisanju:", err);
    }
  };

  if (!songId) return <div>Loading comments...</div>;

  return (
    <div className="comments-container">
      {/* KONTROLE (Sortiranje) */}
      <div style={{ marginBottom: "1rem" }}>
        <label style={{ marginRight: "10px" }}>Sortiraj po:</label>
        <select
          className="glass-select"
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
        >
          <option value="newest">Najnovijim</option>
          <option value="mostLiked">Najpopularnijim</option>
        </select>
      </div>

      {/* UNOS KOMENTARA */}
      <div className="comment-input-area" style={{ marginBottom: "2rem" }}>
        <textarea
          className="glass-textarea"
          placeholder="Napiši komentar..."
          value={newComment}
          onChange={(e) => setNewComment(e.target.value)}
          style={{ width: "100%", minHeight: "80px", marginBottom: "10px" }}
        />
        <button className="glass-button" onClick={handlePostComment}>
          Add a comment
        </button>
      </div>

      {/* LISTA KOMENTARA */}
      {comments.map((c) => (
        <div key={c.id} className="comment-card">
          <img
            src={getImageUrl(c.pictureLocation) || "/fallback-icon.png"}
            className="comment-icon"
            onClick={() => {
              if (c.userid) navigate(`/user/standard/${c.userid}`);
            }}
            alt={`${c.name || "User"} icon`}
            style={{ cursor: "pointer" }}
          />

          <div className="comment-body">
            <div
              className="comment-header"
              style={{ display: "flex", justifyContent: "space-between" }}
            >
              <div className="comment-user">
                <strong>{c.name || "Unknown User"}</strong>
              </div>
              <div style={{marginRight: "10px"}}>
                {/* Dugme za brisanje (prikazuje se samo vlasniku komentara) */}
                {user && user.id === c.userid && (
                  <button
                    className="glass-button"
                    style={{
                      padding: "2px 8px",
                      fontSize: "0.8rem",
                      background: "rgba(255,0,0,0.2)",
                    }}
                    onClick={() => handleDelete(c.id)}
                  >
                    Delete
                  </button>
                )}
                {new Date(Number(c?.createdate)).toLocaleDateString("sr-RS")}
              </div>
            </div>

            <div className="comment-text">{c.comment}</div>
            <div style={{ marginTop: "10px" }}>
              <button
                className="glass-button"
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "6px",
                  padding: "5px 10px",
                  fontSize: "0.9rem",
                  color: c.isLiked ? "#ff4d4d" : "inherit",
                  transition: "color 0.2s ease",
                }}
                onClick={() => handleLike(c.id)}
              >
                <Heart size={18} fill={c.isLiked ? "currentColor" : "none"} />
                <span>{c.likeCounter || 0}</span>
              </button>
            </div>
          </div>
        </div>
      ))}

      {/* LOAD MORE DUGME */}
      {comments.length > 0 && (
        <div style={{ textAlign: "center", marginTop: "20px" }}>
          <button
            className="glass-button"
            onClick={handleLoadMore}
            disabled={loadingMore}
          >
            {loadingMore ? "Učitavanje..." : "Load more"}
          </button>
        </div>
      )}
    </div>
  );
}
