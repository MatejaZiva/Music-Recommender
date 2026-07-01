import "../../styles/index.css";
import useStore from "../../store/store";

export default function SongComments({ comments = [] }) {
  return (
    <div className="comments-container">
        <button glass-button>Add a comment</button>
      {comments.map((c) => (
        <div key={c.id} className="comment-card">
          <img src={c.icon} className="comment-icon"
               onClick={() => console.log("Icon clicked")} />

          <div className="comment-body">
            <div className="comment-user">{c.user.name}</div>
            <div className="comment-text">{c.text}</div>
          </div>
        </div>
      ))}
    </div>
  );
}