import { useState } from "react";

const MAX_CONTENT_LENGTH = 250;

function sanitizeText(rawText) {
  return rawText
    .replace(/<[^>]*>/g, "")
    .replace(/[ \t]+/g, " ")
    .trim();
}

function CreatePostForm({ onAddPost, currentUser, sending = false }) {
  const [topic, setTopic] = useState("React");
  const [content, setContent] = useState("");
  const [errors, setErrors] = useState({});

  const isSubmitDisabled =
    sending ||
    !content.trim() ||
    content.length > MAX_CONTENT_LENGTH;

  function validateForm(cleanContent) {
    const nextErrors = {};

    if (!cleanContent) {
      nextErrors.content = "Nội dung bài viết không được để trống.";
    } else if (cleanContent.length < 5) {
      nextErrors.content = "Nội dung bài viết cần tối thiểu 5 ký tự.";
    } else if (cleanContent.length > MAX_CONTENT_LENGTH) {
      nextErrors.content = `Nội dung không được vượt quá ${MAX_CONTENT_LENGTH} ký tự.`;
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

    const ok = await onAddPost({
      author: currentUser.name,
      topic,
      content: cleanContent,
    });

    // Chỉ reset biểu mẫu sau khi gửi thành công (giữ nguyên dữ liệu khi gửi lỗi để thử lại)
    if (ok !== false) {
      setTopic("React");
      setContent("");
      setErrors({});
    }
  }

  return (
    <section className="post-form-card">
      <h2>Tạo bài viết mới</h2>
      <form onSubmit={handleSubmit} className="post-form" noValidate>
        <p className="posting-as">
          Đăng với tư cách <strong>{currentUser.name}</strong>
        </p>

        <div className="form-group">
          <label htmlFor="topic">Chủ đề</label>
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
          <label htmlFor="content">
            Nội dung bài viết ({content.length}/{MAX_CONTENT_LENGTH})
          </label>
          <textarea
            id="content"
            rows="3"
            disabled={sending}
            placeholder="Bạn đang nghĩ gì về buổi học hôm nay?"
            value={content}
            onChange={(e) => {
              setContent(e.target.value);
              if (errors.content) {
                setErrors((prev) => ({ ...prev, content: "" }));
              }
            }}
          />
          {errors.content && <small className="error-text">{errors.content}</small>}
        </div>

        <button type="submit" disabled={isSubmitDisabled}>
          {sending ? "⏳ Đang gửi..." : "Đăng bài"}
        </button>
      </form>
    </section>
  );
}

export default CreatePostForm;
