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
  ("🚀 ~ SongComments ~ songId:", songId);
  const navigate = useNavigate();
  const user = useStore((s) => s.user);

  const [comments, setComments] = useState(initialComments || []);
  const [newComment, setNewComment] = useState("");
  const [sortBy, setSortBy] = useState("newest");
  const [page, setPage] = useState(2);
  const [loadingMore, setLoadingMore] = useState(false);

  const isFirstRender = useRef(true);
  const initialLoadDone = useRef(false);

  useEffect(() => {
    if (initialComments && isFirstRender.current) {
      setComments(initialComments);
      isFirstRender.current = false;
    }
  }, [initialComments]);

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

  const handlePostComment = async () => {
    if (!newComment.trim()) return;

    const textToPost = newComment;
    setNewComment("");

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
      await postComment(songId, { text: textToPost });

      setTimeout(async () => {
        try {
          const updatedData = await getInitialComments(songId, sortBy);
          if (updatedData && updatedData.length > 0) {
            setComments(updatedData);
          }
        } catch (fetchErr) {
          console.error("Greška pri osvežavanju liste:", fetchErr);
        }
      }, 500);
    } catch (err) {
      console.error("Greška pri dodavanju komentara:", err);
      setComments((prev) => prev.filter((c) => c.id !== tempId));
      setNewComment(textToPost);
    }
  };

  const handleLoadMore = async () => {
    if (comments.length === 0) return;

    const lastComment = comments[comments.length - 1];
    setLoadingMore(true);

    try {
      const newBatch = await getMoreComments(
        songId,
        sortBy,
        lastComment,
        timeStamp,
      );

      if (newBatch && newBatch.length > 0) {
        setComments((prev) => [...prev, ...newBatch]);
      }
    } catch (err) {
      console.error("❌ Greška pri učitavanju:", err);
    } finally {
      setLoadingMore(false);
    }
  };

 const handleLike = async (commentId) => {
    // Sprečavamo lajkovanje privremenih komentara
    if (typeof commentId === "string" && commentId.startsWith("temp-")) {
      return;
    }

    // 1. Čuvamo trenutno stanje u slučaju da API pukne (Backup)
    const backupComments = [...comments];

    // 2. OPTIMISTIČKI UPDATE: Odmah menjamo UI da srce pocrveni i broj se poveća
    setComments((prev) =>
      prev.map((c) => {
        if (c.id === commentId) {
          // Napomena: Proveri da li ti backend šalje c.likeCounter ili c.likecounter (mala slova)
          const currentLikes = parseInt(c.likeCounter || c.likecounter) || 0; 
          // Napomena: Isto važi i za isLiked vs isliked
          const newIsLiked = !(c.isLiked ?? c.isliked); 
          
          return {
            ...c,
            isLiked: newIsLiked,
            likeCounter: newIsLiked
              ? currentLikes + 1
              : Math.max(0, currentLikes - 1),
          };
        }
        return c;
      })
    );

    // 3. Šaljemo zahtev na backend
    try {
      await likeComment(commentId, songId);
    } catch (err) {
      console.error("❌ Greška pri lajkovanju na serveru:", err);
      // Ako server vrati grešku, vraćamo UI na staro stanje da ne lažemo korisnika
      setComments(backupComments);
    }
  };

  // 👇 OPTIMISTIČKO BRISANJE (Instant uklanjanje iz UI-ja) 👇
  const handleDelete = async (commentId) => {
    const backupComments = [...comments];

    // Odmah brišemo iz UI stanja
    setComments((prev) => prev.filter((c) => c.id !== commentId));

    if (typeof commentId === "string" && commentId.startsWith("temp-")) {
      return;
    }

    try {
      await deleteComment(commentId, songId);
    } catch (err) {
      console.error("Greška pri brisanju sa servera:", err);
      // Ako bekend baci grešku, vraćamo ga nazad u listu da UI ne laže korisnika
      setComments(backupComments);
    }
  };

  if (!songId) return <div>Loading comments...</div>;

  return (
    <div className="comments-container">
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
              <div style={{ display: "flex", alignItems: "center", gap: "10px", marginRight: "10px" }}>
                
                {/* 👇 JEDNOSTAVAN CRVENI X ZA BRISANJE 👇 */}
                {user && user.id === c.userid && (
                  <button
                    className="glass-button"
                    style={{
                      color: "#ff4d4d",
                      padding: "2px 6px",
                      fontSize: "0.85rem",
                      fontWeight: "bold",
                    }}
                    onClick={() => handleDelete(c.id)}
                  >
                    ✕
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