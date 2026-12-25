import { useState } from "react";
import { timeAgo, truncateAtWord } from "../utils";

const MAX_PREVIEW = 120;
const AVATAR_COLORS = ["#2563eb", "#7c3aed", "#db2777", "#ea580c", "#059669", "#0891b2"];

function getInitials(name) {
  const parts = name.trim().split(/\s+/);
  return (parts.length > 1 ? parts[0][0] + parts[parts.length - 1][0] : parts[0].slice(0, 2)).toUpperCase();
}

function getColor(name) {
  let sum = 0;
  for (const ch of name) sum += ch.charCodeAt(0);
  return AVATAR_COLORS[sum % AVATAR_COLORS.length];
}

function PostCard({ post, currentUser, onLike, onDelete }) {
  const [expanded, setExpanded] = useState(false);
  const isLongPost = post.content.length > MAX_PREVIEW;
  const liked = post.likedBy.includes(currentUser.id);
  const isOwner = post.authorId === currentUser.id;

  return (
    <article className={`post-card ${liked ? "is-liked" : "is-unliked"}`}>
      <div className="post-meta">
        <div className="post-author">
          <span className="avatar" style={{ background: getColor(post.author) }}>
            {getInitials(post.author)}
          </span>
          <div>
            <strong>{post.author}</strong>
            <span className="post-time" title={new Date(post.createdAt).toLocaleString("vi-VN")}>
              {timeAgo(post.createdAt)}
            </span>
          </div>
        </div>
        {post.topic && <span className="topic-badge">{post.topic}</span>}
      </div>

      <p className="post-content">
        {expanded || !isLongPost ? post.content : truncateAtWord(post.content, MAX_PREVIEW)}
      </p>
      {isLongPost && (
        <button type="button" className="btn-link" onClick={() => setExpanded((v) => !v)}>
          {expanded ? "Thu gọn" : "Xem thêm"}
        </button>
      )}

      <div className="post-actions">
        <span className="like-count">{post.likedBy.length} lượt thích</span>
        <div className="post-action-buttons">
          <button
            type="button"
            className={liked ? "btn-like active" : "btn-like"}
            onClick={() => onLike(post.id)}
          >
            {liked ? "❤️ Đã thích" : "♡ Thích"}
          </button>
          {isOwner && (
            <button type="button" className="btn-delete" onClick={() => onDelete(post.id)}>
              Xóa
            </button>
          )}
        </div>
      </div>
    </article>
  );
}

export default PostCard;