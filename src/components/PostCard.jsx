import { useState } from "react";
import { REACTION_TYPES } from "../data/i18n";
import { MOOD_OPTIONS, VISUAL_CARDS } from "../data/posts";
import { timeAgo, truncateAtWord } from "../utils";

const MAX_PREVIEW = 185;
const AVATAR_COLORS = [
  "#e11d48",
  "#2563eb",
  "#7c3aed",
  "#059669",
  "#ea580c",
  "#0891b2",
];

function getInitials(name) {
  if (name.includes("夜葉")) return "夜葉";
  const clean = name.replace(/\(.*\)/g, "").trim();
  const parts = clean.split(/\s+/);
  return (
    parts.length > 1
      ? parts[0][0] + parts[parts.length - 1][0]
      : parts[0].slice(0, 2)
  ).toUpperCase();
}

function getColor(name) {
  if (name.includes("Dạ Diệp")) return "#be123c";
  let sum = 0;
  for (const ch of name) sum += ch.charCodeAt(0);
  return AVATAR_COLORS[sum % AVATAR_COLORS.length];
}

function PostCard({
  post,
  index = 0,
  currentUser,
  isSaved = false,
  onReact,
  onSendHongBao,
  onVotePoll,
  onDelete,
  onAddComment,
  onShare,
  onToggleSave,
  onTogglePin,
  onBoostPost,
  onViewOnMap,
  lang = "vi",
  t,
}) {
  const [expanded, setExpanded] = useState(false);
  const [showComments, setShowComments] = useState(false);
  const [commentText, setCommentText] = useState("");
  const [burstEmoji, setBurstEmoji] = useState("");
  const [dockOpen, setDockOpen] = useState(false);
  const [spotCoords, setSpotCoords] = useState({ x: 50, y: 50 });

  const isLongPost = post.content.length > MAX_PREVIEW;
  const liked = post.likedBy.includes(currentUser.id);
  const isOwner = post.authorId === currentUser.id;
  const isFounderPost = post.author.includes("Dạ Diệp");

  const userReactionId =
    post.reactionsByUser?.[currentUser.id] || (liked ? "like" : "");
  const activeReactionMeta = REACTION_TYPES.find(
    (r) => r.id === userReactionId
  );

  const usedReactionIcons = Array.from(
    new Set(
      Object.values(post.reactionsByUser || {})
        .map((rId) => REACTION_TYPES.find((r) => r.id === rId)?.icon)
        .filter(Boolean)
    )
  ).slice(0, 3);

  const moodMeta = post.mood
    ? MOOD_OPTIONS.find((m) => m.id === post.mood)
    : null;
  const visualCard = post.visualCardId
    ? VISUAL_CARDS.find((vc) => vc.id === post.visualCardId)
    : null;

  const comments = Array.isArray(post.comments) ? post.comments : [];

  function triggerReaction(reactionId, e) {
    const meta =
      REACTION_TYPES.find((r) => r.id === reactionId) || REACTION_TYPES[0];
    if (userReactionId !== reactionId) {
      setBurstEmoji(meta.icon);
      setTimeout(() => setBurstEmoji(""), 680);
    }
    setDockOpen(false);
    e?.currentTarget?.blur?.();
    onReact(post.id, reactionId);
  }

  function handleHongBaoClick() {
    setBurstEmoji("🧧");
    setTimeout(() => setBurstEmoji(""), 720);
    onSendHongBao?.(post.id);
  }

  function handleCommentSubmit(e) {
    e.preventDefault();
    const clean = commentText.trim();
    if (!clean) return;
    onAddComment(post.id, clean);
    setCommentText("");
    setShowComments(true);
  }

  function handleMouseMove(e) {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setSpotCoords({ x, y });
  }

  const totalPollVotes = post.poll
    ? post.poll.options.reduce((sum, opt) => sum + opt.votes.length, 0)
    : 0;

  return (
    <article
      className={`post-card spotlight-card stagger-item ${
        liked ? "is-liked" : "is-unliked"
      } ${post.isPinned ? "is-pinned" : ""}`}
      style={{
        "--stagger": index + 1,
        "--spot-x": `${spotCoords.x}%`,
        "--spot-y": `${spotCoords.y}%`,
      }}
      onMouseMove={handleMouseMove}
    >
      {(post.isPinned || post.isSponsored) && (
        <div className="post-top-ribbons">
          {post.isPinned && (
            <span className="ribbon-pill ribbon-pin">{t.pinnedBadge}</span>
          )}
          {post.isSponsored && (
            <span className="ribbon-pill ribbon-sponsored">
              {t.sponsoredBadge}
            </span>
          )}
        </div>
      )}

      <div className="post-meta">
        <div className="post-author">
          <span
            className="avatar"
            style={{ background: getColor(post.author) }}
          >
            {getInitials(post.author)}
          </span>
          <div className="author-block">
            <div className="author-title-line">
              <strong className={isFounderPost ? "nitro-text" : ""}>{post.author}</strong>
              {isFounderPost ? (
                <span className="vermilion-seal-mini" title="Các Chủ Dạ Diệp">
                  阁主
                </span>
              ) : (
                <span className="verified-check" title="Verified Creator">
                  ✓
                </span>
              )}
              {moodMeta && (
                <span className="author-mood">
                  {moodMeta.icon} {moodMeta[lang] || moodMeta.vi}
                </span>
              )}
            </div>
            <div className="post-submeta">
              <span
                className="post-time"
                title={new Date(post.createdAt).toLocaleString("vi-VN")}
              >
                {timeAgo(post.createdAt)}
              </span>
              <span>•</span>
              <span className="source-tag-mini">
                {post.source === "api"
                  ? "🌐 REST API"
                  : post.source === "discover"
                  ? t.discoverTag
                  : "🍃 夜葉閣"}
              </span>
            </div>
          </div>
        </div>

        <div className="post-meta-right">
          {post.topic && <span className="topic-badge">{post.topic}</span>}
          <button
            type="button"
            className={isSaved ? "icon-action-mini saved" : "icon-action-mini"}
            onClick={() => onToggleSave(post.id)}
            title={isSaved ? t.btnSaved : t.btnSave}
          >
            {isSaved ? "🔖" : "📑"}
          </button>
          <button
            type="button"
            className={
              post.isPinned ? "icon-action-mini pinned" : "icon-action-mini"
            }
            onClick={() => onTogglePin(post.id)}
            title={post.isPinned ? t.btnUnpin : t.btnPin}
          >
            📌
          </button>
        </div>
      </div>

      <p className="post-content">
        {expanded || !isLongPost
          ? post.content
          : truncateAtWord(post.content, MAX_PREVIEW)}
      </p>
      {isLongPost && (
        <button
          type="button"
          className="btn-link"
          onClick={() => setExpanded((v) => !v)}
        >
          {expanded ? t.seeLess : t.seeMore}
        </button>
      )}

      {post.imageUrl && (
        <div className="post-photo-wrap">
          <img
            src={post.imageUrl}
            alt={post.topic || "Ảnh bài viết"}
            className="post-photo"
            loading="lazy"
          />
        </div>
      )}

      {!post.imageUrl && visualCard && (
        <div
          className="post-visual-banner"
          style={{ background: visualCard.gradient }}
        >
          <span className="visual-badge">{visualCard.badge}</span>
          <h4>{visualCard.title}</h4>
          <p>{visualCard.subtitle}</p>
        </div>
      )}

      {post.poll && (
        <div className="post-poll-card">
          <div className="poll-head">
            <strong>📊 {post.poll.question}</strong>
            <small>
              {totalPollVotes} {t.votesUnit}
            </small>
          </div>
          <div className="poll-options-list">
            {post.poll.options.map((opt) => {
              const voted = opt.votes.includes(currentUser.id);
              const pct =
                totalPollVotes > 0
                  ? Math.round((opt.votes.length / totalPollVotes) * 100)
                  : 0;
              return (
                <button
                  key={opt.id}
                  type="button"
                  className={
                    voted ? "poll-option-btn voted" : "poll-option-btn"
                  }
                  onClick={() => onVotePoll(post.id, opt.id)}
                >
                  <span
                    className="poll-bar-fill"
                    style={{ width: `${pct}%` }}
                  />
                  <span className="poll-opt-text">
                    {voted && <strong className="poll-check">✓ </strong>}
                    {opt.text}
                  </span>
                  <span className="poll-opt-pct">{pct}%</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {post.location && (
        <div className="post-location-card">
          <div className="loc-info">
            <span className="loc-pin-icon">📍</span>
            <div>
              <strong>
                {t.hasLocationAttached}
                {post.location.label ? ` — ${post.location.label}` : ""}
              </strong>
              <small>
                [{post.location.lng.toFixed(5)}, {post.location.lat.toFixed(5)}]
              </small>
            </div>
          </div>
          <button
            type="button"
            className="btn-view-map"
            onClick={() => onViewOnMap(post.location)}
          >
            🗺️ {t.viewOnMap}
          </button>
        </div>
      )}

      <div className="post-engagement-summary">
        <span className="reaction-summary">
          <span className="reaction-icons">
            {usedReactionIcons.length > 0
              ? usedReactionIcons.join("")
              : "👍❤️"}
          </span>{" "}
          <strong>{post.likedBy.length}</strong> {t.likesCount}
          {(post.hongbaoCount || 0) > 0 && (
            <span className="hongbao-stat-pill">
              🧧 {post.hongbaoCount} {t.hongbaoCount}
            </span>
          )}
        </span>
        <div className="engagement-right">
          <button
            type="button"
            className="summary-text-btn"
            onClick={() => setShowComments((v) => !v)}
          >
            {comments.length} {t.commentsCount}
          </button>
          <span>•</span>
          <span>
            {post.shares || 0} {t.sharesCount}
          </span>
        </div>
      </div>

      {/* Thanh hành động: Nút Thích TO -> Rê chuột hiện 6 Cảm xúc -> Đã thích NHỎ XÍU + Nút Hồng Bao 🧧 */}
      <div className="post-actions">
        <div
          className={dockOpen ? "like-morph-slot dock-open" : "like-morph-slot"}
          onMouseEnter={() => setDockOpen(true)}
          onMouseLeave={() => setDockOpen(false)}
        >
          <div className="reaction-dock" role="toolbar" aria-label="Reactions">
            {REACTION_TYPES.map((rt) => (
              <button
                key={rt.id}
                type="button"
                className={
                  userReactionId === rt.id
                    ? "reaction-dock-item selected"
                    : "reaction-dock-item"
                }
                onClick={(e) => triggerReaction(rt.id, e)}
                title={rt[lang] || rt.vi}
              >
                <span>{rt.icon}</span>
              </button>
            ))}
          </div>

          {burstEmoji && (
            <span className="reaction-burst-particle" aria-hidden="true">
              {burstEmoji}
            </span>
          )}

          <button
            type="button"
            className={
              liked ? "btn-like btn-like-tiny active" : "btn-like btn-like-big"
            }
            style={
              liked && activeReactionMeta
                ? { "--reacted-color": activeReactionMeta.color }
                : undefined
            }
            onClick={(e) =>
              triggerReaction(liked ? userReactionId || "like" : "like", e)
            }
          >
            {liked
              ? `${activeReactionMeta?.icon || "❤️"} ${
                  activeReactionMeta?.[lang] ||
                  activeReactionMeta?.vi ||
                  t.btnLikedTiny
                }`
              : t.btnLikeBig}
          </button>
        </div>

        <div className="post-action-buttons">
          <button
            type="button"
            className="btn-fb-action btn-hongbao"
            onClick={handleHongBaoClick}
            title="Đả thưởng Hồng Bao may mắn cho tác giả"
          >
            {t.btnHongBao}
          </button>
          <button
            type="button"
            className={showComments ? "btn-fb-action active" : "btn-fb-action"}
            onClick={() => setShowComments((v) => !v)}
          >
            {t.btnComment}
          </button>
          <button
            type="button"
            className="btn-fb-action"
            onClick={() => onShare(post.id)}
          >
            {t.btnShare}
          </button>
          <button
            type="button"
            className="btn-fb-action btn-boost-mini"
            onClick={() => onBoostPost(post.id)}
          >
            {t.btnBoostPost}
          </button>
          {isOwner && (
            <button
              type="button"
              className="btn-delete"
              onClick={() => onDelete(post.id)}
            >
              {t.btnDelete}
            </button>
          )}
        </div>
      </div>

      <div
        className={
          showComments ? "comments-accordion is-open" : "comments-accordion"
        }
      >
        <div className="comments-accordion-inner">
          <div className="comments-box">
            {comments.length === 0 ? (
              <p className="no-comments-hint">{t.noCommentsYet}</p>
            ) : (
              <ul className="comments-list">
                {comments.map((c) => (
                  <li key={c.id} className="comment-item">
                    <span
                      className="comment-avatar"
                      style={{ background: getColor(c.author) }}
                    >
                      {getInitials(c.author)}
                    </span>
                    <div className="comment-bubble">
                      <div className="comment-head">
                        <strong>{c.author}</strong>
                        <small>{timeAgo(c.createdAt)}</small>
                      </div>
                      <p>{c.text}</p>
                    </div>
                  </li>
                ))}
              </ul>
            )}

            <form className="comment-form" onSubmit={handleCommentSubmit}>
              <span
                className="comment-avatar"
                style={{ background: getColor(currentUser.name) }}
              >
                {getInitials(currentUser.name)}
              </span>
              <input
                type="text"
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                placeholder={t.writeCommentPlaceholder}
              />
              <button
                type="submit"
                className="btn-small"
                disabled={!commentText.trim()}
              >
                {t.sendComment}
              </button>
            </form>
          </div>
        </div>
      </div>
    </article>
  );
}

export default PostCard;
