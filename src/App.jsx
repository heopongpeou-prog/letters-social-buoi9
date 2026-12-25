import { useEffect, useRef, useState } from "react";
import Header from "./components/Header";
import CreatePostForm from "./components/CreatePostForm";
import NewsFeed from "./components/NewsFeed";
import Pagination from "./components/Pagination";
import Footer from "./components/Footer";
import Login from "./components/Login";
import { initialPosts, users } from "./data/posts";
import { getPosts, sendPost } from "./services/postService";

const SESSION_KEY = "letters-social-session";
const STORAGE_KEY = "letters-social-posts-v4-12";
const TOPICS = ["React", "JavaScript", "UI/UX", "Công nghệ", "Chia sẻ học tập"];

function isApiPost(post) {
  return post.source === "api" || String(post.id).startsWith("api-");
}

function loadLocalPosts() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return initialPosts;
    const parsed = JSON.parse(saved);
    return Array.isArray(parsed)
      ? parsed.filter((post) => !isApiPost(post))
      : initialPosts;
  } catch {
    return initialPosts;
  }
}

function mergeApiPosts(currentPosts, apiPosts) {
  const existingApiById = new Map(
    currentPosts.filter(isApiPost).map((post) => [post.id, post])
  );
  const localPosts = currentPosts.filter((post) => !isApiPost(post));
  const seenIds = new Set();
  const dedupedApiPosts = [];

  for (const apiPost of apiPosts) {
    if (seenIds.has(apiPost.id)) continue;
    seenIds.add(apiPost.id);
    const existing = existingApiById.get(apiPost.id);
    dedupedApiPosts.push(
      existing ? { ...apiPost, likedBy: existing.likedBy } : apiPost
    );
  }

  return [...localPosts, ...dedupedApiPosts];
}

function App() {
  const [posts, setPosts] = useState(loadLocalPosts);
  const [currentUserId, setCurrentUserId] = useState(() =>
    localStorage.getItem(SESSION_KEY)
  );
  const [toast, setToast] = useState(null);
  const [showFeed, setShowFeed] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [selectedTopic, setSelectedTopic] = useState("Tất cả");
  const [likedOnly, setLikedOnly] = useState(false);
  const [keyword, setKeyword] = useState("");
  const [sortBy, setSortBy] = useState("newest");
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(4);

  // Trạng thái gọi REST API (GET, tải lại, POST)
  const [loading, setLoading] = useState(true);
  const [reloading, setReloading] = useState(false);
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState("");

  const reloadControllerRef = useRef(null);

  // GET danh sách bài viết từ API khi component mount
  useEffect(() => {
    const controller = new AbortController();

    async function loadPosts() {
      try {
        setLoading(true);
        setError("");
        const apiPosts = await getPosts(controller.signal);
        setPosts((current) => mergeApiPosts(current, apiPosts));
      } catch (err) {
        if (err.name !== "AbortError") {
          setError(err.message || "Không tải được bài viết");
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    loadPosts();
    return () => controller.abort();
  }, []);

  // Hủy request tải lại nếu component unmount
  useEffect(() => {
    return () => reloadControllerRef.current?.abort();
  }, []);

  // Lưu bài viết cục bộ vào localStorage và cập nhật tiêu đề trang
  useEffect(() => {
    const localOnly = posts.filter((post) => !isApiPost(post));
    localStorage.setItem(STORAGE_KEY, JSON.stringify(localOnly));
    document.title = `Letters Social Mini - ${posts.length} bài viết`;
  }, [posts]);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 5000);
    return () => clearTimeout(timer);
  }, [toast]);

  const currentUser = users.find((u) => u.id === currentUserId);

  function handleLogin(id) {
    localStorage.setItem(SESSION_KEY, id);
    setCurrentUserId(id);
  }

  function handleLogout() {
    localStorage.removeItem(SESSION_KEY);
    setCurrentUserId(null);
    setShowForm(false);
    setSendError("");
  }

  // Bài tập nâng cao A: Tải lại từ API có Loading riêng, không trùng ID
  async function handleReloadFromApi() {
    if (loading || reloading) return;
    reloadControllerRef.current?.abort();
    const controller = new AbortController();
    reloadControllerRef.current = controller;

    try {
      setReloading(true);
      setError("");
      const apiPosts = await getPosts(controller.signal);
      setPosts((current) => mergeApiPosts(current, apiPosts));
    } catch (err) {
      if (err.name !== "AbortError") {
        setError(err.message || "Không tải được bài viết");
      }
    } finally {
      if (!controller.signal.aborted) {
        setReloading(false);
      }
    }
  }

  // Bài 2 & Bài tập nâng cao B: POST bài viết lên API, trả true/false để Form chỉ reset khi thành công
  async function handleAddPost(newPostData) {
    try {
      setSending(true);
      setSendError("");
      await sendPost(newPostData);
      const localPost = {
        id: `local-${Date.now()}`,
        authorId: currentUser.id,
        author: newPostData.author || currentUser.name,
        topic: newPostData.topic,
        createdAt: Date.now(),
        content: newPostData.content,
        likedBy: [],
        comments: [],
        source: "local",
      };
      setPosts((current) => [localPost, ...current]);
      setShowForm(false);
      setShowFeed(true);
      setSelectedTopic("Tất cả");
      setLikedOnly(false);
      setKeyword("");
      setCurrentPage(1);
      return true;
    } catch (err) {
      setSendError(err.message || "Gửi bài viết thất bại");
      return false;
    } finally {
      setSending(false);
    }
  }

  function handleLike(id) {
    setPosts((prev) =>
      prev.map((post) => {
        if (post.id !== id) return post;
        const liked = post.likedBy.includes(currentUser.id);
        return {
          ...post,
          likedBy: liked
            ? post.likedBy.filter((uid) => uid !== currentUser.id)
            : [...post.likedBy, currentUser.id],
        };
      })
    );
  }

  function handleDelete(id) {
    const index = posts.findIndex((p) => p.id === id);
    if (index === -1) return;
    setToast({ post: posts[index], index });
    setPosts((prev) => prev.filter((post) => post.id !== id));
  }

  function handleUndo() {
    if (!toast) return;
    setPosts((prev) => {
      const next = [...prev];
      next.splice(Math.min(toast.index, next.length), 0, toast.post);
      return next;
    });
    setToast(null);
  }

  function handleClearFilters() {
    setSelectedTopic("Tất cả");
    setLikedOnly(false);
    setKeyword("");
    setCurrentPage(1);
  }

  function handlePageChange(nextPage) {
    setCurrentPage(nextPage);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  if (!currentUser) return <Login onLogin={handleLogin} />;

  const query = keyword.trim().toLowerCase();
  const filteredPosts = posts
    .filter(
      (post) =>
        (selectedTopic === "Tất cả" || post.topic === selectedTopic) &&
        (!likedOnly || post.likedBy.includes(currentUser.id)) &&
        (!query ||
          post.content.toLowerCase().includes(query) ||
          post.author.toLowerCase().includes(query))
    )
    .sort((a, b) =>
      sortBy === "likes"
        ? b.likedBy.length - a.likedBy.length
        : b.createdAt - a.createdAt
    );

  const hasFilter = selectedTopic !== "Tất cả" || likedOnly || query !== "";
  const totalLikes = posts.reduce((sum, p) => sum + p.likedBy.length, 0);
  const apiPostCount = posts.filter(isApiPost).length;
  const localPostCount = posts.length - apiPostCount;

  const totalPages = Math.max(1, Math.ceil(filteredPosts.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const startIndex = (safePage - 1) * pageSize;
  const endIndex = Math.min(startIndex + pageSize, filteredPosts.length);
  const paginatedPosts = filteredPosts.slice(startIndex, endIndex);

  return (
    <>
      <Header
        totalPosts={posts.length}
        totalLikes={totalLikes}
        currentUser={currentUser}
        onLogout={handleLogout}
      />
      <main className="page">
        <div className="toolbar">
          <button
            type="button"
            onClick={() => {
              setShowForm((v) => !v);
              setSendError("");
            }}
          >
            {showForm ? "✕ Đóng biểu mẫu" : "✎ Tạo bài viết"}
          </button>
          <button
            type="button"
            className="btn-secondary"
            onClick={() => setShowFeed((v) => !v)}
          >
            {showFeed ? "Ẩn bảng tin" : "Hiện bảng tin"}
          </button>
          <button
            type="button"
            className="btn-reload"
            onClick={handleReloadFromApi}
            disabled={loading || reloading}
          >
            {reloading ? "⏳ Đang tải lại..." : "🔄 Tải lại từ API"}
          </button>
        </div>

        {showForm && (
          <div className="form-wrapper">
            {sending && (
              <p className="status-banner status-loading" role="status">
                ⏳ Đang gửi bài viết...
              </p>
            )}
            {sendError && (
              <p className="status-banner status-error" role="alert">
                ⚠️ {sendError}. Nội dung biểu mẫu vẫn được giữ nguyên để bạn thử lại.
              </p>
            )}
            <CreatePostForm
              onAddPost={handleAddPost}
              currentUser={currentUser}
              sending={sending}
            />
          </div>
        )}

        <section className="filter-bar">
          <input
            type="search"
            className="search-input"
            placeholder="🔍 Tìm theo nội dung hoặc tác giả..."
            value={keyword}
            onChange={(e) => {
              setKeyword(e.target.value);
              setCurrentPage(1);
            }}
          />
          <div className="filter-row">
            <div className="chips">
              {["Tất cả", ...TOPICS].map((t) => (
                <button
                  key={t}
                  type="button"
                  className={selectedTopic === t ? "chip active" : "chip"}
                  onClick={() => {
                    setSelectedTopic(t);
                    setCurrentPage(1);
                  }}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>
          <div className="filter-row">
            <label className="liked-only">
              <input
                type="checkbox"
                checked={likedOnly}
                onChange={(e) => {
                  setLikedOnly(e.target.checked);
                  setCurrentPage(1);
                }}
              />
              Chỉ xem bài đã thích
            </label>
            <select
              aria-label="Sắp xếp bài viết"
              value={sortBy}
              onChange={(e) => {
                setSortBy(e.target.value);
                setCurrentPage(1);
              }}
            >
              <option value="newest">Mới nhất</option>
              <option value="likes">Nhiều lượt thích</option>
            </select>
            <select
              aria-label="Số bài mỗi trang"
              value={pageSize}
              onChange={(e) => {
                setPageSize(Number(e.target.value));
                setCurrentPage(1);
              }}
            >
              <option value={4}>4 bài / trang</option>
              <option value={6}>6 bài / trang</option>
              <option value={12}>12 bài / trang</option>
            </select>
            {hasFilter && (
              <button
                type="button"
                className="btn-secondary btn-small"
                onClick={handleClearFilters}
              >
                Xóa bộ lọc
              </button>
            )}
          </div>
        </section>

        {loading && (
          <p className="status-banner status-loading" role="status">
            ⏳ Đang tải bài viết từ API...
          </p>
        )}
        {reloading && (
          <p className="status-banner status-loading" role="status">
            🔄 Đang tải lại bài viết từ API...
          </p>
        )}
        {error && (
          <p className="status-banner status-error" role="alert">
            ⚠️ {error}. Đang dùng dữ liệu mẫu.
          </p>
        )}

        <div className="feed-summary">
          <p className="feed-counter">
            {filteredPosts.length > 0
              ? `Hiển thị ${startIndex + 1}–${endIndex} / ${filteredPosts.length} bài viết (Trang ${safePage}/${totalPages})`
              : `Đang hiển thị 0/${posts.length} bài viết`}
          </p>
          <div className="source-stats">
            {apiPostCount > 0 ? (
              <span className="source-pill source-api">
                🌐 Bài API: <strong>{apiPostCount}</strong>
              </span>
            ) : (
              !loading && (
                <span className="source-pill source-empty">
                  🌐 Chưa có bài API
                </span>
              )
            )}
            {localPostCount > 0 && (
              <span className="source-pill source-local">
                📝 Bài cục bộ: <strong>{localPostCount}</strong>
              </span>
            )}
          </div>
        </div>

        {showFeed && (
          <>
            <NewsFeed
              posts={paginatedPosts}
              hasFilter={hasFilter}
              currentUser={currentUser}
              onLike={handleLike}
              onDelete={handleDelete}
            />
            <Pagination
              currentPage={safePage}
              totalPages={totalPages}
              onPageChange={handlePageChange}
            />
          </>
        )}
      </main>
      {toast && (
        <div className="toast" role="status">
          <span>Đã xóa bài viết.</span>
          <button type="button" onClick={handleUndo}>
            Hoàn tác
          </button>
        </div>
      )}
      <Footer />
    </>
  );
}

export default App;
