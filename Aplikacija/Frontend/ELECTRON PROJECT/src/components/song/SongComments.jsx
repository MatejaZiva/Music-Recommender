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
import { Heart } from "lucide-react";
import { useTranslation } from "react-i18next";
import { deleteAdminComment } from "../../api/adminApi";
import getImageUrl from "../../utils/getImageUrl";

export default function SongComments({
  songId,
  comments: initialComments,
  timeStamp,
  songOwnerId,
}) {
  const navigate = useNavigate();
  const user = useStore((s) => s.user);
  const { t } = useTranslation();

  const [comments, setComments] = useState(initialComments || []);
  const [newComment, setNewComment] = useState("");
  const [sortBy, setSortBy] = useState("newest");
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const isMounted = useRef(false);

  const formatDate = (dateValue) => {
    if (!dateValue) return "";
    const date = new Date(isNaN(dateValue) ? dateValue : Number(dateValue));
    return isNaN(date.getTime()) ? "" : date.toLocaleDateString("sr-RS");
  };

  useEffect(() => {
    if (!isMounted.current) {
      isMounted.current = true;
      return;
    }
    
    if (!songId) return;

    const fetchSorted = async () => {
      try {
        const data = await getInitialComments(songId, sortBy);
        setComments(data || []);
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
      sortBy === "newest" ? [tempComment, ...prev] : [...prev, tempComment]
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
        timeStamp
      );

      if (newBatch && newBatch.length > 0) {
        setComments((prev) => [...prev, ...newBatch]);
      } else {
        setHasMore(false);
      }
    } catch (err) {
      console.error("❌ Greška pri učitavanju:", err);
    } finally {
      setLoadingMore(false);
    }
  };

  const handleLike = async (commentId) => {
    if (typeof commentId === "string" && commentId.startsWith("temp-")) {
      return;
    }

    setComments((prev) =>
      prev.map((c) => {
        if (c.id === commentId) {
          const currentLikes = parseInt(c.likeCounter ?? c.likecounter ?? 0, 10);
          const isCurrentlyLiked = c.isLiked ?? c.isliked ?? false;

          return {
            ...c,
            isLiked: !isCurrentlyLiked,
            likeCounter: !isCurrentlyLiked
              ? currentLikes + 1
              : Math.max(0, currentLikes - 1),
          };
        }
        return c;
      })
    );

    try {
      await likeComment(commentId, songId);
    } catch (err) {
      console.error("❌ Greška pri lajkovanju na serveru:", err);
      setComments((prev) =>
        prev.map((c) => {
          if (c.id === commentId) {
            const currentLikes = parseInt(c.likeCounter ?? c.likecounter ?? 0, 10);
            const isCurrentlyLiked = c.isLiked ?? c.isliked ?? false;
            return {
              ...c,
              isLiked: !isCurrentlyLiked,
              likeCounter: !isCurrentlyLiked
                ? currentLikes + 1
                : Math.max(0, currentLikes - 1),
            };
          }
          return c;
        })
      );
    }
  };

  const handleDelete = async (commentId) => {
    if (typeof commentId === "string" && commentId.startsWith("temp-")) {
      setComments((prev) => prev.filter((c) => c.id !== commentId));
      return;
    }

    const commentIndex = comments.findIndex((c) => c.id === commentId);
    if (commentIndex === -1) return;
    const commentToRestore = comments[commentIndex];

    setComments((prev) => prev.filter((c) => c.id !== commentId));

    try {
      if (user?.typeOfUser === "administrator") {
        await deleteAdminComment(commentId);
      } else {
        await deleteComment(commentId, songId);
      }
    } catch (err) {
      console.error("Greška pri brisanju sa servera:", err);
      setComments((prev) => {
        const newComments = [...prev];
        newComments.splice(commentIndex, 0, commentToRestore);
        return newComments;
      });
    }
  };

  if (!songId) return <div>{t("Loading comments...")}</div>;

  return (
    <div className="comments-container">
      <div style={{ marginBottom: "1rem" }}>
        <label style={{ marginRight: "10px" }}>{t("Sort by:")}</label>
        <select
          className="glass-select"
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
        >
          <option value="newest">{t("Newest")}</option>
          <option value="mostLiked">{t("Most Popular")}</option>
        </select>
      </div>

      {(user?.typeOfUser === "standard" || user?.typeOfUser === "artist") && (
        <div className="comment-input-area" style={{ marginBottom: "2rem" }}>
          <textarea
            className="glass-textarea"
            placeholder={t("Write a comment...")}
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            style={{ width: "100%", minHeight: "80px", marginBottom: "10px" }}
          />
          <button className="glass-button" onClick={handlePostComment}>
            {t("Add a comment")}
          </button>
        </div>
      )}

      {comments.map((c) => (
        <CommentItem
          key={c.id}
          c={c}
          user={user}
          navigate={navigate}
          formatDate={formatDate}
          handleDelete={handleDelete}
          handleLike={handleLike}
          songOwnerId={songOwnerId} // <-- DODATO PROSLIĐIVANJE PROPA
        />
      ))}

      {comments.length > 0 && hasMore && (
        <div style={{ textAlign: "center", marginTop: "20px" }}>
          <button
            className="glass-button"
            onClick={handleLoadMore}
            disabled={loadingMore}
          >
            {loadingMore ? t("Loading...") : t("Load more")}
          </button>
        </div>
      )}
    </div>
  );
}

// <-- DODAT songOwnerId U PARAMETRE KOMPONENTE
function CommentItem({ c, user, navigate, formatDate, handleDelete, handleLike, songOwnerId }) {
  const avatarSrc = getImageUrl(c.pictureLocation) || "/fallback-icon.png";
  
  const isLiked = c.isLiked ?? c.isliked ?? false;
  const likeCount = c.likeCounter ?? c.likecounter ?? 0;
  
  // PRECIZNA LOGIKA ZA BRISANJE
  const isAdmin = user?.typeOfUser === "administrator";
  const isCommentAuthor = user && c.userid && String(user.id) === String(c.userid);
  const isSongOwner = user?.typeOfUser === "artist" && user?.id && songOwnerId && String(user.id) === String(songOwnerId);

  // Korisnik može da obriše komentar ako je Admin, ili ako je napisao komentar, ili ako je Artist čija je ovo pesma
  const canDelete = isAdmin || isCommentAuthor || isSongOwner;

  return (
    <div className="comment-card">
      <img
        src={avatarSrc}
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
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <span>{"   ", formatDate(c.createdate || c.createdDate)}</span>

            {canDelete && (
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
          </div>
        </div>

        <div className="comment-text">{c.comment}</div>
        
        <div style={{ marginTop: "10px" }}>
          {isAdmin ? (
            <div
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "6px",
                padding: "5px 10px",
                fontSize: "0.9rem",
                color: isLiked ? "#ff4d4d" : "inherit",
              }}
            >
              <Heart size={18} fill={isLiked ? "currentColor" : "none"} />
              <span>{likeCount}</span>
            </div>
          ) : (
            <button
              className="glass-button"
              style={{
                display: "flex",
                alignItems: "center",
                gap: "6px",
                padding: "5px 10px",
                fontSize: "0.9rem",
                color: isLiked ? "#ff4d4d" : "inherit",
                transition: "color 0.2s ease",
              }}
              onClick={() => handleLike(c.id)}
            >
              <Heart size={18} fill={isLiked ? "currentColor" : "none"} />
              <span>{likeCount}</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}