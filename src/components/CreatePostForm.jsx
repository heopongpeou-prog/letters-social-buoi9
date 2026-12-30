import { useState } from "react";
import {
  AI_COPILOT_TEMPLATES,
  MOOD_OPTIONS,
  VISUAL_CARDS,
} from "../data/posts";

const MAX_CONTENT_LENGTH = 320;

function sanitizeText(rawText) {
  return rawText
    .replace(/<[^>]*>/g, "")
    .replace(/[ \t]+/g, " ")
    .trim();
}

function CreatePostForm({
  onAddPost,
  currentUser,
  sending = false,
  attachedLocation = null,
  onClearAttachedLocation,
  onOpenMapPicker,
  onNotify,
  lang = "vi",
  t,
}) {
  const [topic, setTopic] = useState("React");
  const [mood, setMood] = useState("");
  const [visualCardId, setVisualCardId] = useState("");
  const [content, setContent] = useState("");
  const [aiStep, setAiStep] = useState(0);
  const [errors, setErrors] = useState({});

  // Tính năng tạo Khảo sát Bình chọn trực tiếp (Facebook Live Poll)
  const [enablePoll, setEnablePoll] = useState(false);
  const [pollQuestion, setPollQuestion] = useState("");
  const [pollOptions, setPollOptions] = useState(["", ""]);

  const isSubmitDisabled =
    sending || !content.trim() || content.length > MAX_CONTENT_LENGTH;

  function handleAiSuggest() {
    const pool =
      AI_COPILOT_TEMPLATES[topic] || AI_COPILOT_TEMPLATES["Công nghệ"];
    const picked = pool[aiStep % pool.length];
    setAiStep((s) => s + 1);
    setContent(picked);
    setErrors({});
    onNotify?.(t.aiAppliedToast);
  }

  function validateForm(cleanContent) {
    const nextErrors = {};

    if (!cleanContent) {
      nextErrors.content =
        lang === "vi"
          ? "Nội dung bài viết không được để trống."
          : "Post content cannot be empty.";
    } else if (cleanContent.length < 5) {
      nextErrors.content =
        lang === "vi"
          ? "Nội dung bài viết cần tối thiểu 5 ký tự."
          : "Post content requires at least 5 characters.";
    } else if (cleanContent.length > MAX_CONTENT_LENGTH) {
      nextErrors.content =
        lang === "vi"
          ? `Nội dung không được vượt quá ${MAX_CONTENT_LENGTH} ký tự.`
          : `Content must not exceed ${MAX_CONTENT_LENGTH} characters.`;
    }

    return nextErrors;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (sending) return;

    const cleanContent = sanitizeText(content);
    const validationErrors = validateForm(cleanContent);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    let pollPayload = null;
    if (enablePoll && pollQuestion.trim()) {
      const validOpts = pollOptions
        .map((o) => sanitizeText(o))
        .filter(Boolean);
      if (validOpts.length >= 2) {
        pollPayload = {
          question: sanitizeText(pollQuestion),
          options: validOpts.map((txt, idx) => ({
            id: `opt-${Date.now()}-${idx}`,
            text: txt,
            votes: [],
          })),
        };
      }
    }

    const ok = await onAddPost({
      author: currentUser.name,
      topic,
      mood,
      visualCardId,
      poll: pollPayload,
      content: cleanContent,
    });

    if (ok !== false) {
      setTopic("React");
      setMood("");
      setVisualCardId("");
      setContent("");
      setEnablePoll(false);
      setPollQuestion("");
      setPollOptions(["", ""]);
      setErrors({});
    }
  }

  return (
    <section className="post-form-card morph-reveal">
      <div className="form-head-row">
        <div>
          <h2>{t.formTitle}</h2>
          <p className="posting-as">
            {t.postingAs} <strong>{currentUser.name}</strong>
          </p>
        </div>

        <button
          type="button"
          className="btn-ai-copilot"
          onClick={handleAiSuggest}
          disabled={sending}
        >
          {t.aiSuggestBtn}
        </button>
      </div>

      <form onSubmit={handleSubmit} className="post-form" noValidate>
        <div className="form-grid-3">
          <div className="form-group">
            <label htmlFor="topic">{t.topicLabel}</label>
            <select
              id="topic"
              value={topic}
              disabled={sending}
              onChange={(e) => setTopic(e.target.value)}
            >
              <option value="React">React</option>
              <option value="JavaScript">JavaScript</option>
              <option value="UI/UX">UI/UX</option>
              <option value="Công nghệ">Công nghệ</option>
              <option value="Chia sẻ học tập">Chia sẻ học tập</option>
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="mood">{t.moodLabel}</label>
            <select
              id="mood"
              value={mood}
              disabled={sending}
              onChange={(e) => setMood(e.target.value)}
            >
              <option value="">{t.moodNone}</option>
              {MOOD_OPTIONS.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.icon} {m[lang]}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="visualCard">{t.imageLabel}</label>
            <select
              id="visualCard"
              value={visualCardId}
              disabled={sending}
              onChange={(e) => setVisualCardId(e.target.value)}
            >
              <option value="">{t.imageNone}</option>
              {VISUAL_CARDS.map((vc) => (
                <option key={vc.id} value={vc.id}>
                  {vc.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Thanh đính kèm Vị trí Bản đồ & Khảo sát Bình chọn */}
        <div className="form-addons-row">
          {attachedLocation ? (
            <div className="attached-loc-chip">
              <span>
                📍 <strong>{t.attachedLocationLabel}</strong>{" "}
                {attachedLocation.label ? `${attachedLocation.label} ` : ""}(
                {attachedLocation.lat.toFixed(5)},{" "}
                {attachedLocation.lng.toFixed(5)})
              </span>
              <button
                type="button"
                className="btn-tiny-ghost"
                onClick={onClearAttachedLocation}
              >
                ✕ {t.clearLocationBtn}
              </button>
            </div>
          ) : (
            <button
              type="button"
              className="btn-pick-location"
              onClick={onOpenMapPicker}
            >
              🗺️ {t.pickOnMapBtn}
            </button>
          )}

          <button
            type="button"
            className={
              enablePoll ? "btn-pick-location active" : "btn-pick-location"
            }
            onClick={() => setEnablePoll((v) => !v)}
          >
            {enablePoll ? t.removePollToggle : t.addPollToggle}
          </button>
        </div>

        {/* Khối tạo Bình chọn trực tiếp kiểu Facebook */}
        {enablePoll && (
          <div className="poll-builder-box morph-reveal">
            <div className="form-group">
              <label>{t.pollQuestionLabel}</label>
              <input
                type="text"
                value={pollQuestion}
                onChange={(e) => setPollQuestion(e.target.value)}
                placeholder={t.pollQuestionPlaceholder}
              />
            </div>
            <div className="poll-options-inputs">
              {pollOptions.map((opt, idx) => (
                <input
                  key={idx}
                  type="text"
                  value={opt}
                  onChange={(e) => {
                    const copy = [...pollOptions];
                    copy[idx] = e.target.value;
                    setPollOptions(copy);
                  }}
                  placeholder={`${t.pollOptPlaceholder} ${idx + 1}`}
                />
              ))}
            </div>
            {pollOptions.length < 4 && (
              <button
                type="button"
                className="btn-tiny-link"
                onClick={() => setPollOptions((p) => [...p, ""])}
              >
                {t.addPollOptionBtn}
              </button>
            )}
          </div>
        )}

        <div className="form-group">
          <div className="label-counter-row">
            <label htmlFor="content">{t.contentLabel}</label>
            <span
              className={
                content.length > MAX_CONTENT_LENGTH
                  ? "char-counter over"
                  : "char-counter"
              }
            >
              {content.length}/{MAX_CONTENT_LENGTH}
            </span>
          </div>
          <textarea
            id="content"
            rows="3"
            disabled={sending}
            placeholder={t.contentPlaceholder}
            value={content}
            onChange={(e) => {
              setContent(e.target.value);
              if (errors.content) {
                setErrors((prev) => ({ ...prev, content: "" }));
              }
            }}
          />
          {errors.content && (
            <small className="error-text">{errors.content}</small>
          )}
        </div>

        <div className="form-submit-row">
          <button
            type="submit"
            className="btn-submit-post"
            disabled={isSubmitDisabled}
          >
            {sending ? t.submittingPostBtn : `🚀 ${t.submitPostBtn}`}
          </button>
        </div>
      </form>
    </section>
  );
}

export default CreatePostForm;
