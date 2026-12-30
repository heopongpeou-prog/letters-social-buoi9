import { useState } from "react";

const QUICK_STICKERS = ["🔥", "❤️", "🚀", "👍", "😂", "🎉"];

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

function MiniChat({ peer, selectedLocation, onClose, t }) {
  const [messages, setMessages] = useState([
    {
      id: "m-init",
      from: "peer",
      text: `Chào bạn! Mình là ${peer.name} (${peer.role}). Cần trao đổi bài Buổi 9 Mapbox hay ghim tọa độ học nhóm cứ nhắn mình nhé! 👋`,
    },
  ]);
  const [draft, setDraft] = useState("");
  const [peerTyping, setPeerTyping] = useState(false);

  function pushUserMessage(contentText) {
    const userMsg = { id: `m-${Date.now()}`, from: "me", text: contentText };
    setMessages((prev) => [...prev, userMsg]);
    setPeerTyping(true);

    setTimeout(() => {
      setPeerTyping(false);
      setMessages((prev) => [
        ...prev,
        {
          id: `m-reply-${Date.now()}`,
          from: "peer",
          text: t.chatAutoReply,
        },
      ]);
    }, 850);
  }

  function handleSend(e) {
    e.preventDefault();
    const clean = draft.trim();
    if (!clean) return;
    setDraft("");
    pushUserMessage(clean);
  }

  function handleShareLocation() {
    const coords = selectedLocation || {
      lng: 106.7009,
      lat: 10.7769,
      label: "TP.HCM",
    };
    pushUserMessage(
      `📍 ${coords.label ? `${coords.label} • ` : ""}[${coords.lat.toFixed(
        4
      )}, ${coords.lng.toFixed(4)}]`
    );
  }

  return (
    <div className="mini-chat-dock morph-reveal">
      <div className="mini-chat-header">
        <div className="mini-chat-peer">
          <span className="contact-avatar">{getInitials(peer.name)}</span>
          <div>
            <strong>{peer.name}</strong>
            <small>🟢 {t.onlineNow}</small>
          </div>
        </div>
        <button type="button" className="mini-chat-close" onClick={onClose}>
          ✕
        </button>
      </div>

      <div className="mini-chat-messages">
        {messages.map((m) => (
          <div
            key={m.id}
            className={
              m.from === "me"
                ? "chat-msg chat-msg-me"
                : "chat-msg chat-msg-peer"
            }
          >
            {m.text}
          </div>
        ))}
        {peerTyping && (
          <div className="chat-msg chat-msg-peer typing-bubble">
            <span className="typing-dot" />
            <span className="typing-dot" />
            <span className="typing-dot" />
          </div>
        )}
      </div>

      {/* Thanh Sticker nhanh + Gửi tọa độ bản đồ */}
      <div className="mini-chat-quickbar">
        <div className="sticker-pills">
          {QUICK_STICKERS.map((st) => (
            <button
              key={st}
              type="button"
              className="sticker-btn"
              onClick={() => pushUserMessage(st)}
            >
              {st}
            </button>
          ))}
        </div>
        <button
          type="button"
          className="btn-chat-loc"
          onClick={handleShareLocation}
          title={t.sendLocationChat}
        >
          📍 Pin
        </button>
      </div>

      <form className="mini-chat-form" onSubmit={handleSend}>
        <input
          type="text"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder={t.chatPlaceholder}
        />
        <button type="submit" disabled={!draft.trim()}>
          ➤
        </button>
      </form>
    </div>
  );
}

export default MiniChat;
