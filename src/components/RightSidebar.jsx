import { LIVE_AUDIO_ROOMS, WEIBO_HOT_SEARCH } from "../data/posts";

function getInitials(name) {
  if (name.includes("夜葉")) return "夜";
  const clean = name.replace(/\(.*\)/g, "").trim();
  const parts = clean.split(/\s+/);
  return (
    parts.length > 1
      ? parts[0][0] + parts[parts.length - 1][0]
      : parts[0].slice(0, 2)
  ).toUpperCase();
}

function getRoomTitle(room, lang) {
  if (lang === "zh") return room.titleZh || room.titleVi;
  if (lang === "en") return room.titleEn || room.titleVi;
  return room.titleVi;
}

// Cột phải tinh gọn: Thịnh hành • (Admin) Hoạt động trực tiếp • Phòng Live • Bạn bè online
function RightSidebar({
  isAdmin = false,
  liveSimEnabled,
  liveEvents = [],
  joinedRoomId,
  onToggleJoinRoom,
  onSelectTopic,
  users,
  currentUser,
  onOpenChat,
  onPokeUser,
  lang,
  t,
}) {
  const friends = users.filter((u) => u.id !== currentUser.id).slice(0, 8);

  return (
    <aside className="sidebar-right" aria-label="Right sidebar">
      <div className="glass-card weibo-hot-card stagger-item" style={{ "--stagger": 1 }}>
        <h4 className="sidebar-heading">{t.hotSearchTitle}</h4>
        <div className="weibo-hot-list">
          {WEIBO_HOT_SEARCH.map((item) => (
            <button
              key={item.id}
              type="button"
              className="weibo-hot-row"
              onClick={() => onSelectTopic(item.topic)}
            >
              <span className={item.rank <= 3 ? `weibo-rank rank-${item.rank}` : "weibo-rank"}>
                {item.rank}
              </span>
              <div className="weibo-topic-col">
                <strong>{lang === "zh" ? item.zhTag : item.tag}</strong>
                <small>{item.heat}</small>
              </div>
              <span className={`weibo-badge badge-${item.badgeType}`}>{item.badge}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Hoạt động trực tiếp: CHỈ Admin nhìn thấy */}
      {isAdmin && liveSimEnabled && (
        <div className="glass-card live-pulse-card stagger-item" style={{ "--stagger": 2 }}>
          <div className="card-title-row">
            <h4 className="sidebar-heading" style={{ margin: 0 }}>
              {t.livePulseTitle}
            </h4>
            <span className="live-dot-badge">ADMIN</span>
          </div>
          <ul className="live-pulse-list">
            {liveEvents.slice(0, 3).map((ev) => (
              <li key={ev.id} className="live-pulse-item">
                <span className="pulse-ev-icon">{ev.icon}</span>
                <span>{ev[lang] || ev.vi}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="glass-card live-rooms-card stagger-item" style={{ "--stagger": 3 }}>
        <h4 className="sidebar-heading">{t.liveRoomsTitle}</h4>
        <div className="rooms-stack">
          {LIVE_AUDIO_ROOMS.map((room) => {
            const isJoined = joinedRoomId === room.id;
            return (
              <div key={room.id} className={isJoined ? "room-item active" : "room-item"}>
                <div className="room-top">
                  <span className="room-tag">{room.liveTag}</span>
                  {isJoined && (
                    <span className="audio-equalizer" aria-hidden="true">
                      <i />
                      <i />
                      <i />
                      <i />
                    </span>
                  )}
                </div>
                <h5>{getRoomTitle(room, lang)}</h5>
                <div className="room-bottom">
                  <small>
                    🎧 {room.listeners + (isJoined ? 1 : 0)} {t.listeningCount}
                  </small>
                  <button
                    type="button"
                    className={isJoined ? "btn-room-join joined" : "btn-room-join"}
                    onClick={() => onToggleJoinRoom(room.id)}
                  >
                    {isJoined ? t.leaveRoom : t.joinRoom}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="glass-card contacts-card stagger-item" style={{ "--stagger": 4 }}>
        <h4 className="sidebar-heading">{t.contactsTitle}</h4>
        <ul className="contacts-list">
          {friends.map((person) => (
            <li key={person.id} className="contact-row-shell">
              <button type="button" className="contact-btn" onClick={() => onOpenChat(person)}>
                <span className="contact-avatar-wrap">
                  <span className="contact-avatar">{getInitials(person.name)}</span>
                  <span className={person.online ? "presence-dot online" : "presence-dot"} />
                </span>
                <div className="contact-meta">
                  <strong className={person.access === "admin" ? "nitro-text" : ""}>
                    {person.name}
                  </strong>
                  <small>{person.role}</small>
                </div>
              </button>
              <button
                type="button"
                className="btn-poke"
                onClick={() => onPokeUser(person)}
                title={t.pokeBtn}
                aria-label={t.pokeBtn}
              >
                👋
              </button>
            </li>
          ))}
        </ul>
      </div>
    </aside>
  );
}

export default RightSidebar;
