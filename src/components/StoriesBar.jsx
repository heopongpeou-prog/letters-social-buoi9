import { useState } from "react";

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

function StoriesBar({ stories, currentUser, onAddStory, t }) {
  const [activeStory, setActiveStory] = useState(null);
  const [creating, setCreating] = useState(false);
  const [storyText, setStoryText] = useState("");

  function handleCreateSubmit(e) {
    e.preventDefault();
    if (!storyText.trim()) return;
    onAddStory(storyText.trim());
    setStoryText("");
    setCreating(false);
  }

  return (
    <section className="stories-section stagger-item" style={{ "--stagger": 1 }}>
      <div className="stories-strip">
        {/* Thẻ tạo tin 24h mới */}
        <button
          type="button"
          className="story-card story-create-card"
          onClick={() => setCreating((v) => !v)}
        >
          <div className="story-create-top">
            <span className="story-user-initials">
              {getInitials(currentUser.name)}
            </span>
          </div>
          <div className="story-plus-badge">+</div>
          <span className="story-create-label">{t.createStory}</span>
        </button>

        {/* Danh sách tin nổi bật */}
        {stories.map((st) => (
          <button
            key={st.id}
            type="button"
            className="story-card"
            style={{ background: st.gradient }}
            onClick={() => setActiveStory(st)}
          >
            <div className="story-card-head">
              <span
                className="story-avatar-ring"
                style={{ background: st.avatarBg }}
              >
                {getInitials(st.author)}
              </span>
              <span className="story-tag-pill">{st.badge}</span>
            </div>
            <div className="story-card-bottom">
              <p className="story-headline">{st.title}</p>
              <small className="story-author-name">{st.author}</small>
            </div>
          </button>
        ))}
      </div>

      {/* Ô nhập tạo tin nhanh mượt mà */}
      {creating && (
        <form className="story-inline-creator" onSubmit={handleCreateSubmit}>
          <input
            type="text"
            maxLength={90}
            value={storyText}
            onChange={(e) => setStoryText(e.target.value)}
            placeholder={t.storyPrompt}
            autoFocus
          />
          <button type="submit" className="btn-small">
            ✨ {t.createStory}
          </button>
          <button
            type="button"
            className="btn-secondary btn-small"
            onClick={() => setCreating(false)}
          >
            ✕
          </button>
        </form>
      )}

      {/* Modal xem chi tiết Story */}
      {activeStory && (
        <div
          className="story-lightbox-backdrop"
          onClick={() => setActiveStory(null)}
        >
          <div
            className="story-lightbox-card"
            style={{ background: activeStory.gradient }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="story-progress-track">
              <div className="story-progress-bar" />
            </div>
            <div className="story-lightbox-top">
              <div className="story-lightbox-user">
                <span
                  className="story-avatar-ring"
                  style={{ background: activeStory.avatarBg }}
                >
                  {getInitials(activeStory.author)}
                </span>
                <div>
                  <strong>{activeStory.author}</strong>
                  <small>{activeStory.time}</small>
                </div>
              </div>
              <button
                type="button"
                className="story-close-btn"
                onClick={() => setActiveStory(null)}
              >
                ✕
              </button>
            </div>
            <div className="story-lightbox-center">
              <span className="story-tag-pill">{activeStory.badge}</span>
              <h3>{activeStory.title}</h3>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

export default StoriesBar;
