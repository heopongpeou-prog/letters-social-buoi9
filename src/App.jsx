import { useEffect, useRef, useState } from "react";
import Header from "./components/Header";
import LeftSidebar from "./components/LeftSidebar";
import RightSidebar from "./components/RightSidebar";
import DanmakuBanner from "./components/DanmakuBanner";
import StoriesBar from "./components/StoriesBar";
import CreatePostForm from "./components/CreatePostForm";
import MapView from "./components/MapView";
import NewsFeed from "./components/NewsFeed";
import Pagination from "./components/Pagination";
import MiniChat from "./components/MiniChat";
import CommandPalette from "./components/CommandPalette";
import Footer from "./components/Footer";
import Login from "./components/Login";
import {
  BUSINESS_OFFERS,
  INITIAL_DANMAKU,
  initialPosts,
  initialStories,
  LIVE_AUDIO_ROOMS,
  LIVE_PULSE_TEMPLATES,
  users,
} from "./data/posts";
import {
  getRealTimeColorMode,
  getRealTimeSeason,
  SEASON_META,
  translations,
} from "./data/i18n";
import { getPosts, sendPost } from "./services/postService";
import "./App.css";

const SESSION_KEY = "dadiep-cac-session";
const STORAGE_KEY = "dadiep-cac-posts-v4-1";
const SAVED_KEY = "dadiep-cac-saved-v4-1";
const LANG_KEY = "dadiep-cac-lang";
const THEME_KEY = "letters-social-theme-setting";
const SEASON_KEY = "letters-social-season-setting";

const TOPICS = ["React", "JavaScript", "UI/UX", "Công nghệ", "Chia sẻ học tập"];

function runWithMorphTransition(fn) {
  if (
    typeof document !== "undefined" &&
    typeof document.startViewTransition === "function"
  ) {
    document.startViewTransition(() => {
      fn();
    });
  } else {
    fn();
  }
}

function isApiPost(post) {
  return post.source === "api" || String(post.id).startsWith("api-");
}

function loadLocalPosts() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return initialPosts;
    const parsed = JSON.parse(saved);
    return Array.isArray(parsed) && parsed.length > 0
      ? parsed.filter((post) => !isApiPost(post))
      : initialPosts;
  } catch {
    return initialPosts;
  }
}

function loadSavedIds() {
  try {
    const raw = localStorage.getItem(SAVED_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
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
      existing
        ? {
            ...apiPost,
            likedBy: existing.likedBy,
            reactionsByUser: existing.reactionsByUser || {},
            hongbaoCount: existing.hongbaoCount || 0,
            comments: existing.comments || [],
            shares: existing.shares || 0,
            isPinned: Boolean(existing.isPinned),
            isSponsored: Boolean(existing.isSponsored),
          }
        : apiPost
    );
  }

  return [...localPosts, ...dedupedApiPosts];
}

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

function App() {
  const [posts, setPosts] = useState(loadLocalPosts);
  const [stories, setStories] = useState(initialStories);
  const [savedIds, setSavedIds] = useState(loadSavedIds);
  const [claimedOffers, setClaimedOffers] = useState([]);
  const [bonusXp, setBonusXp] = useState(0);

  // Mặc định vào thẳng danh hiệu chính chủ Dạ Diệp (u0) nếu chưa có session cũ
  const [currentUserId, setCurrentUserId] = useState(
    () => localStorage.getItem(SESSION_KEY) || "u0"
  );

  // Tam Ngữ (VI / 中文 / EN) + Tự động hóa 24 Tiết khí 4 Mùa & Sáng/Đêm Real-time
  const [nowTime, setNowTime] = useState(() => new Date());
  const [lang, setLang] = useState(
    () => localStorage.getItem(LANG_KEY) || "vi"
  );
  const [themeSetting, setThemeSetting] = useState(
    () => localStorage.getItem(THEME_KEY) || "auto"
  );
  const [seasonSetting, setSeasonSetting] = useState(
    () => localStorage.getItem(SEASON_KEY) || "auto"
  );

  // Mưa Đạn Mạc Bilibili (弹幕), Command Palette, Trà Thất Live & Bản đồ Buổi 9
  const [activeTab, setActiveTab] = useState("feed");
  const [cmdOpen, setCmdOpen] = useState(false);
  const [danmakuEnabled, setDanmakuEnabled] = useState(true);
  const [danmakuItems, setDanmakuItems] = useState(() =>
    INITIAL_DANMAKU.map((text, idx) => ({
      id: `dm-init-${idx}`,
      text,
      isMine: false,
    }))
  );
  const [liveSimEnabled, setLiveSimEnabled] = useState(true);
  const [liveEvents, setLiveEvents] = useState(() =>
    LIVE_PULSE_TEMPLATES.slice(0, 3).map((item, i) => ({
      ...item,
      id: `ev-init-${i}`,
    }))
  );
  const [joinedRoomId, setJoinedRoomId] = useState(null);

  const [showFeed, setShowFeed] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [showMap, setShowMap] = useState(false);
  const [selectedLocation, setSelectedLocation] = useState(null);
  const [attachedLocation, setAttachedLocation] = useState(null);
  const [focusMapLocation, setFocusMapLocation] = useState(null);
  const [activeChatPeer, setActiveChatPeer] = useState(null);

  // Bộ lọc & phân trang
  const [selectedTopic, setSelectedTopic] = useState("Tất cả");
  const [likedOnly, setLikedOnly] = useState(false);
  const [savedOnly, setSavedOnly] = useState(false);
  const [withLocationOnly, setWithLocationOnly] = useState(false);
  const [withPollOnly, setWithPollOnly] = useState(false);
  const [keyword, setKeyword] = useState("");
  const [sortBy, setSortBy] = useState("newest");
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(4);

  const [toast, setToast] = useState(null);

  // Trạng thái gọi REST API (Buổi 8)
  const [loading, setLoading] = useState(true);
  const [reloading, setReloading] = useState(false);
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState("");

  const reloadControllerRef = useRef(null);
  const mapSectionRef = useRef(null);
  const formSectionRef = useRef(null);
  const liveStepRef = useRef(3);

  const t = translations[lang] || translations.vi;
  const effectiveSeason =
    seasonSetting === "auto" ? getRealTimeSeason(nowTime) : seasonSetting;
  const effectiveColorMode =
    themeSetting === "auto" ? getRealTimeColorMode(nowTime) : themeSetting;

  useEffect(() => {
    const interval = setInterval(() => setNowTime(new Date()), 20000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (!liveSimEnabled) return;
    const interval = setInterval(() => {
      const tpl =
        LIVE_PULSE_TEMPLATES[
          liveStepRef.current % LIVE_PULSE_TEMPLATES.length
        ];
      liveStepRef.current += 1;
      setLiveEvents((prev) => [
        { ...tpl, id: `ev-${Date.now()}` },
        ...prev.slice(0, 3),
      ]);
    }, 9500);
    return () => clearInterval(interval);
  }, [liveSimEnabled]);

  useEffect(() => {
    function handleGlobalKeys(e) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCmdOpen((v) => !v);
        return;
      }
      const tag = document.activeElement?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      if (e.ctrlKey || e.metaKey || e.altKey) return;

      const tabMap = {
        "1": "feed",
        "2": "map",
        "3": "rooms",
        "4": "saved",
        "5": "market",
      };
      if (tabMap[e.key]) {
        handleSelectTab(tabMap[e.key]);
      }
    }
    window.addEventListener("keydown", handleGlobalKeys);
    return () => window.removeEventListener("keydown", handleGlobalKeys);
  });

  useEffect(() => {
    document.documentElement.dataset.season = effectiveSeason;
    document.documentElement.dataset.theme = effectiveColorMode;
    document.documentElement.lang = lang === "zh" ? "zh-CN" : lang;
  }, [effectiveSeason, effectiveColorMode, lang]);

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

  useEffect(() => {
    return () => reloadControllerRef.current?.abort();
  }, []);

  useEffect(() => {
    const localOnly = posts.filter((post) => !isApiPost(post));
    localStorage.setItem(STORAGE_KEY, JSON.stringify(localOnly));
    const sMeta = SEASON_META[effectiveSeason];
    const sName = (sMeta[lang] || sMeta.vi).name;
    document.title = `${t.brandName} • ${t.brandHanzi} (${posts.length}) • ${sName}`;
  }, [posts, effectiveSeason, lang, t.brandName, t.brandHanzi]);

  useEffect(() => {
    localStorage.setItem(SAVED_KEY, JSON.stringify(savedIds));
  }, [savedIds]);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 4600);
    return () => clearTimeout(timer);
  }, [toast]);

  const currentUser = users.find((u) => u.id === currentUserId);

  function showInfoToast(message) {
    setToast({ type: "info", message });
  }

  function handleCycleLang() {
    runWithMorphTransition(() => {
      setLang((prev) => {
        const order = ["vi", "zh", "en"];
        const next = order[(order.indexOf(prev) + 1) % order.length];
        localStorage.setItem(LANG_KEY, next);
        return next;
      });
    });
  }

  function handleCycleTheme() {
    runWithMorphTransition(() => {
      setThemeSetting((prev) => {
        const order = ["auto", "light", "dark"];
        const next = order[(order.indexOf(prev) + 1) % order.length];
        localStorage.setItem(THEME_KEY, next);
        return next;
      });
    });
  }

  function handleChangeSeason(nextSeason) {
    runWithMorphTransition(() => {
      setSeasonSetting(nextSeason);
      localStorage.setItem(SEASON_KEY, nextSeason);
    });
  }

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

  function handleSelectTab(tab) {
    runWithMorphTransition(() => {
      setActiveTab(tab);
      if (tab === "map") {
        setShowMap(true);
        setSavedOnly(false);
        setTimeout(() => {
          mapSectionRef.current?.scrollIntoView({
            behavior: "smooth",
            block: "center",
          });
        }, 80);
      } else if (tab === "saved") {
        setSavedOnly(true);
        setShowFeed(true);
        setCurrentPage(1);
      } else if (tab === "feed") {
        setSavedOnly(false);
        setShowFeed(true);
      }
    });
  }

  function handleSendDanmaku(text) {
    setDanmakuEnabled(true);
    setDanmakuItems((prev) => [
      { id: `dm-${Date.now()}`, text: `✨ ${currentUser.name}: ${text}`, isMine: true },
      ...prev.slice(0, 8),
    ]);
    setBonusXp((x) => x + 15);
  }

  function handleSendHongBao(postId) {
    setPosts((prev) =>
      prev.map((post) =>
        post.id === postId
          ? { ...post, hongbaoCount: (post.hongbaoCount || 0) + 1 }
          : post
      )
    );
    setBonusXp((x) => x + 88);
    showInfoToast(t.hongbaoSentToast);
  }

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
        mood: newPostData.mood || "",
        visualCardId: newPostData.visualCardId || "",
        poll: newPostData.poll || null,
        location: attachedLocation
          ? {
              lng: attachedLocation.lng,
              lat: attachedLocation.lat,
              label: attachedLocation.label || "",
            }
          : null,
        createdAt: Date.now(),
        content: newPostData.content,
        likedBy: [],
        reactionsByUser: {},
        hongbaoCount: 0,
        comments: [],
        shares: 0,
        isPinned: false,
        source: "local",
      };
      setPosts((current) => [localPost, ...current]);
      setAttachedLocation(null);
      setShowForm(false);
      setShowFeed(true);
      setSelectedTopic("Tất cả");
      setLikedOnly(false);
      setSavedOnly(false);
      setWithLocationOnly(false);
      setWithPollOnly(false);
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

  function handleUseLocationForPost(overrideLoc = null) {
    const loc = overrideLoc || selectedLocation;
    if (!loc) return;
    setAttachedLocation(loc);
    setShowForm(true);
    showInfoToast(t.locationReadyToast);
    setTimeout(() => {
      formSectionRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "center",
      });
    }, 80);
  }

  function handleViewPostOnMap(location) {
    const synced = { ...location, _ts: Date.now() };
    setShowMap(true);
    setActiveTab("map");
    setFocusMapLocation(synced);
    setSelectedLocation(synced);
    setTimeout(() => {
      mapSectionRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "center",
      });
    }, 90);
  }

  function handleFlyToLandmark(lm) {
    handleViewPostOnMap({
      lng: lm.lng,
      lat: lm.lat,
      label: lm.name,
    });
  }

  function handleReact(postId, reactionId = "like") {
    setPosts((prev) =>
      prev.map((post) => {
        if (post.id !== postId) return post;
        const alreadyLiked = post.likedBy.includes(currentUser.id);
        const currentReaction =
          post.reactionsByUser?.[currentUser.id] ||
          (alreadyLiked ? "like" : "");
        const nextReactions = { ...(post.reactionsByUser || {}) };

        if (alreadyLiked && currentReaction === reactionId) {
          delete nextReactions[currentUser.id];
          return {
            ...post,
            likedBy: post.likedBy.filter((uid) => uid !== currentUser.id),
            reactionsByUser: nextReactions,
          };
        }

        nextReactions[currentUser.id] = reactionId;
        return {
          ...post,
          likedBy: alreadyLiked
            ? post.likedBy
            : [...post.likedBy, currentUser.id],
          reactionsByUser: nextReactions,
        };
      })
    );
  }

  function handleVotePoll(postId, optionId) {
    setPosts((prev) =>
      prev.map((post) => {
        if (post.id !== postId || !post.poll) return post;
        const nextOptions = post.poll.options.map((opt) => {
          const hasVotedThis = opt.votes.includes(currentUser.id);
          if (opt.id === optionId) {
            return {
              ...opt,
              votes: hasVotedThis
                ? opt.votes.filter((uid) => uid !== currentUser.id)
                : [...opt.votes, currentUser.id],
            };
          }
          return {
            ...opt,
            votes: opt.votes.filter((uid) => uid !== currentUser.id),
          };
        });
        return {
          ...post,
          poll: { ...post.poll, options: nextOptions },
        };
      })
    );
  }

  function handleAddComment(postId, text) {
    const newComment = {
      id: `cmt-${Date.now()}`,
      authorId: currentUser.id,
      author: currentUser.name,
      text,
      createdAt: Date.now(),
    };
    setPosts((prev) =>
      prev.map((post) =>
        post.id === postId
          ? { ...post, comments: [...(post.comments || []), newComment] }
          : post
      )
    );
  }

  function handleShare(postId) {
    setPosts((prev) =>
      prev.map((post) =>
        post.id === postId ? { ...post, shares: (post.shares || 0) + 1 } : post
      )
    );
    showInfoToast(t.linkCopied);
  }

  function handleToggleSave(postId) {
    setSavedIds((prev) =>
      prev.includes(postId)
        ? prev.filter((id) => id !== postId)
        : [...prev, postId]
    );
  }

  function handleTogglePin(postId) {
    runWithMorphTransition(() => {
      setPosts((prev) =>
        prev.map((post) =>
          post.id === postId ? { ...post, isPinned: !post.isPinned } : post
        )
      );
    });
  }

  function handleBoostPost(postId) {
    setPosts((prev) =>
      prev.map((post) =>
        post.id === postId ? { ...post, isSponsored: true } : post
      )
    );
    showInfoToast(t.boostSuccessToast);
  }

  function handleClaimOffer(offerId) {
    setClaimedOffers((prev) =>
      prev.includes(offerId) ? prev : [...prev, offerId]
    );
    showInfoToast(t.orderSuccessToast);
  }

  function handlePokeUser(person) {
    showInfoToast(`${t.pokedToast} ${person.name}! 👋✨`);
  }

  function handleAddStory(title) {
    const palettes = [
      "linear-gradient(160deg, #090d1a 0%, #134e4a 52%, #e11d48 100%)",
      "linear-gradient(160deg, #7f1d1d 0%, #e11d48 55%, #fbbf24 100%)",
      "linear-gradient(160deg, #1e1b4b 0%, #4338ca 55%, #38bdf8 100%)",
    ];
    const nextStory = {
      id: `st-${Date.now()}`,
      author: currentUser.name,
      avatarBg: "#e11d48",
      badge: "🍃 Mới",
      title,
      gradient: palettes[stories.length % palettes.length],
      time: "Vừa xong",
    };
    setStories((prev) => [nextStory, ...prev]);
    showInfoToast(t.storyAdded);
  }

  function handleDelete(id) {
    const index = posts.findIndex((p) => p.id === id);
    if (index === -1) return;
    setToast({ type: "undo", post: posts[index], index });
    setPosts((prev) => prev.filter((post) => post.id !== id));
  }

  function handleUndo() {
    if (!toast || toast.type !== "undo") return;
    setPosts((prev) => {
      const next = [...prev];
      next.splice(Math.min(toast.index, next.length), 0, toast.post);
      return next;
    });
    setToast(null);
  }

  function handleClearFilters() {
    runWithMorphTransition(() => {
      setSelectedTopic("Tất cả");
      setLikedOnly(false);
      setSavedOnly(false);
      setWithLocationOnly(false);
      setWithPollOnly(false);
      setKeyword("");
      setActiveTab("feed");
      setCurrentPage(1);
    });
  }

  function handlePageChange(nextPage) {
    runWithMorphTransition(() => {
      setCurrentPage(nextPage);
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  const seasonParticles = SEASON_META[effectiveSeason]?.particles || ["🍃"];

  if (!currentUser) {
    return (
      <Login
        onLogin={handleLogin}
        effectiveSeason={effectiveSeason}
        effectiveColorMode={effectiveColorMode}
        onCycleTheme={handleCycleTheme}
        lang={lang}
        onCycleLang={handleCycleLang}
      />
    );
  }

  const query = keyword.trim().toLowerCase();
  const filteredPosts = posts
    .filter(
      (post) =>
        (selectedTopic === "Tất cả" || post.topic === selectedTopic) &&
        (!likedOnly || post.likedBy.includes(currentUser.id)) &&
        (!savedOnly || savedIds.includes(post.id)) &&
        (!withLocationOnly || Boolean(post.location)) &&
        (!withPollOnly || Boolean(post.poll)) &&
        (!query ||
          post.content.toLowerCase().includes(query) ||
          post.author.toLowerCase().includes(query) ||
          (post.location?.label || "").toLowerCase().includes(query))
    )
    .sort((a, b) => {
      if (a.isPinned !== b.isPinned) return a.isPinned ? -1 : 1;
      if (sortBy === "likes") return b.likedBy.length - a.likedBy.length;
      if (sortBy === "comments")
        return (b.comments?.length || 0) - (a.comments?.length || 0);
      return b.createdAt - a.createdAt;
    });

  const hasFilter =
    selectedTopic !== "Tất cả" ||
    likedOnly ||
    savedOnly ||
    withLocationOnly ||
    withPollOnly ||
    query !== "";

  const totalLikes = posts.reduce((sum, p) => sum + p.likedBy.length, 0);
  const apiPostCount = posts.filter(isApiPost).length;
  const localPostCount = posts.length - apiPostCount;
  const postsWithLocation = posts.filter((p) => Boolean(p.location));
  const userPostCount = posts.filter(
    (p) => p.authorId === currentUser.id
  ).length;

  const totalPages = Math.max(1, Math.ceil(filteredPosts.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const startIndex = (safePage - 1) * pageSize;
  const endIndex = Math.min(startIndex + pageSize, filteredPosts.length);
  const paginatedPosts = filteredPosts.slice(startIndex, endIndex);

  const notifications = [
    {
      id: "n1",
      icon: "🍃",
      text:
        lang === "zh"
          ? "欢迎来到夜葉閣 (Dạ Diệp Các) 新国潮 4.1 专属空间！"
          : lang === "en"
          ? "Welcome to Da Diep Cac (夜葉閣) Neo-Oriental 4.1 Pavilion!"
          : "Chào mừng đến với Dạ Diệp Các (夜葉閣) — dấu ấn riêng của Dạ Diệp!",
      time: "Vừa xong",
    },
    {
      id: "n2",
      icon: "🗺️",
      text:
        lang === "zh"
          ? "页脚迷你矩形地图已与主雷达地图双向实时同步。"
          : lang === "en"
          ? "Footer Rectangular Mini-Map is synced in real-time with Radar Map."
          : "Bản đồ Mini chữ nhật ở Footer đã đồng bộ 2 chiều với Radar chính.",
      time: "Buổi 9",
    },
    {
      id: "n3",
      icon: "🧧",
      text:
        lang === "zh"
          ? "点击右上角语言按钮可一键切换 🇻🇳 VI / 🇨🇳 中文 / 🇬🇧 EN。"
          : lang === "en"
          ? "Click the Header language button to switch VI / 中文 / EN."
          : "Bấm nút Ngôn ngữ trên Header để chuyển mượt VI • 中文 • EN.",
      time: "Guochao",
    },
  ];

  return (
    <div className="app-viewport">
      <div className="seasonal-ambient-layer" aria-hidden="true">
        {Array.from({ length: 8 }, (_, idx) => (
          <span
            key={idx}
            className="ambient-particle"
            style={{
              "--p-left": `${8 + idx * 12}%`,
              "--p-delay": `${idx * 1.9}s`,
              "--p-duration": `${16 + (idx % 4) * 4}s`,
            }}
          >
            {seasonParticles[idx % seasonParticles.length]}
          </span>
        ))}
      </div>

      <CommandPalette
        isOpen={cmdOpen}
        onClose={() => setCmdOpen(false)}
        onNewPost={() => {
          setShowForm(true);
          setTimeout(() => {
            formSectionRef.current?.scrollIntoView({
              behavior: "smooth",
              block: "center",
            });
          }, 80);
        }}
        onFlyToLandmark={handleFlyToLandmark}
        onChangeSeason={handleChangeSeason}
        onCycleTheme={handleCycleTheme}
        onCycleLang={handleCycleLang}
        onSelectTab={handleSelectTab}
        lang={lang}
        t={t}
      />

      <Header
        totalPosts={posts.length}
        totalLikes={totalLikes}
        currentUser={currentUser}
        onLogout={handleLogout}
        lang={lang}
        onCycleLang={handleCycleLang}
        themeSetting={themeSetting}
        effectiveColorMode={effectiveColorMode}
        onCycleTheme={handleCycleTheme}
        seasonSetting={seasonSetting}
        effectiveSeason={effectiveSeason}
        onChangeSeason={handleChangeSeason}
        danmakuEnabled={danmakuEnabled}
        onToggleDanmaku={() => setDanmakuEnabled((v) => !v)}
        liveSimEnabled={liveSimEnabled}
        onToggleLiveSim={() => setLiveSimEnabled((v) => !v)}
        onOpenCommandPalette={() => setCmdOpen(true)}
        nowTime={nowTime}
        activeTab={activeTab}
        onSelectTab={handleSelectTab}
        keyword={keyword}
        onSearchChange={(val) => {
          setKeyword(val);
          setCurrentPage(1);
        }}
        savedCount={savedIds.length}
        notifications={notifications}
        t={t}
      />

      <div className="fb-shell">
        <LeftSidebar
          currentUser={currentUser}
          userPostCount={userPostCount}
          totalLikes={totalLikes}
          bonusXp={bonusXp}
          checkinCount={postsWithLocation.length}
          savedCount={savedIds.length}
          activeTab={activeTab}
          onSelectTab={handleSelectTab}
          onSelectTopic={(tp) => {
            runWithMorphTransition(() => {
              setSelectedTopic(tp);
              setCurrentPage(1);
            });
          }}
          onNotify={showInfoToast}
          effectiveSeason={effectiveSeason}
          seasonSetting={seasonSetting}
          onChangeSeason={handleChangeSeason}
          lang={lang}
          t={t}
        />

        <main className="feed-column">
          {/* Hoành Phi Dạ Diệp Các + Mưa Đạn Mạc Bilibili (弹幕) */}
          <DanmakuBanner
            items={danmakuItems}
            enabled={danmakuEnabled}
            onSendDanmaku={handleSendDanmaku}
            t={t}
          />

          <StoriesBar
            stories={stories}
            currentUser={currentUser}
            onAddStory={handleAddStory}
            t={t}
          />

          {activeTab === "rooms" && (
            <section className="glass-card market-hero-panel morph-reveal">
              <div className="market-hero-head">
                <div>
                  <span className="pro-badge">夜葉茶室 • LIVE AUDIO</span>
                  <h2>{t.liveRoomsTitle}</h2>
                </div>
                <button
                  type="button"
                  className="btn-secondary btn-small"
                  onClick={() => handleSelectTab("feed")}
                >
                  ✕
                </button>
              </div>
              <div className="rooms-stage-grid">
                {LIVE_AUDIO_ROOMS.map((room) => {
                  const isJoined = joinedRoomId === room.id;
                  const title =
                    lang === "zh"
                      ? room.titleZh
                      : lang === "en"
                      ? room.titleEn
                      : room.titleVi;
                  return (
                    <div
                      key={room.id}
                      className={isJoined ? "room-item active" : "room-item"}
                    >
                      <div className="room-top">
                        <span className="room-tag">{room.liveTag}</span>
                        {isJoined && (
                          <span className="audio-equalizer">
                            <i />
                            <i />
                            <i />
                            <i />
                          </span>
                        )}
                      </div>
                      <h5>{title}</h5>
                      <p className="offer-desc">Host: {room.host}</p>
                      <div className="room-bottom">
                        <small>
                          🎧 {room.listeners + (isJoined ? 1 : 0)}{" "}
                          {t.listeningCount}
                        </small>
                        <button
                          type="button"
                          className={
                            isJoined ? "btn-room-join joined" : "btn-room-join"
                          }
                          onClick={() =>
                            setJoinedRoomId((cur) =>
                              cur === room.id ? null : room.id
                            )
                          }
                        >
                          {isJoined ? t.leaveRoom : t.joinRoom}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {activeTab === "market" && (
            <section className="glass-card market-hero-panel morph-reveal">
              <div className="market-hero-head">
                <div>
                  <span className="pro-badge">小红书 × 夜葉 COMMERCE</span>
                  <h2>{t.marketplaceTitle}</h2>
                  <p>{t.kpiTitle}</p>
                </div>
                <button
                  type="button"
                  className="btn-secondary btn-small"
                  onClick={() => handleSelectTab("feed")}
                >
                  ✕
                </button>
              </div>
              <div className="market-hero-grid">
                {BUSINESS_OFFERS.map((offer) => {
                  const copy = offer[lang] || offer.vi;
                  const isClaimed = claimedOffers.includes(offer.id);
                  return (
                    <div key={offer.id} className="market-hero-card">
                      <span className="market-hero-icon">{offer.icon}</span>
                      <span className="offer-tag">{offer.tag}</span>
                      <h3>{copy.title}</h3>
                      <p>{copy.desc}</p>
                      <div className="offer-footer">
                        <div className="offer-price">
                          <strong>{copy.price}</strong>
                          <del>{copy.oldPrice}</del>
                        </div>
                        <button
                          type="button"
                          className={
                            isClaimed ? "btn-offer claimed" : "btn-offer"
                          }
                          onClick={() => handleClaimOffer(offer.id)}
                        >
                          {isClaimed ? t.claimed : t.buyNow}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          <section
            className="glass-card composer-trigger-card stagger-item"
            style={{ "--stagger": 2 }}
          >
            <div className="composer-top-row">
              <span className="composer-avatar">
                {getInitials(currentUser.name)}
              </span>
              <button
                type="button"
                className="composer-fake-input"
                onClick={() => {
                  setShowForm(true);
                  setSendError("");
                }}
              >
                {currentUser.name.replace(/\(.*\)/g, "").trim()}{" "}
                {t.mindPlaceholder}
              </button>
            </div>

            <div className="toolbar">
              <button
                type="button"
                onClick={() => {
                  setShowForm((v) => !v);
                  setSendError("");
                }}
              >
                {showForm ? t.btnCloseForm : t.btnCreatePost}
              </button>

              <button
                type="button"
                className={showMap ? "btn-map active" : "btn-map"}
                onClick={() => setShowMap((v) => !v)}
              >
                {showMap ? t.btnHideMap : t.btnShowMap}
              </button>

              <button
                type="button"
                className="btn-secondary"
                onClick={() => setShowFeed((v) => !v)}
              >
                {showFeed
                  ? lang === "zh"
                    ? "隐藏广场"
                    : lang === "en"
                    ? "Hide Feed"
                    : "Ẩn bảng tin"
                  : lang === "zh"
                  ? "显示广场"
                  : lang === "en"
                  ? "Show Feed"
                  : "Hiện bảng tin"}
              </button>

              <button
                type="button"
                className="btn-reload"
                onClick={handleReloadFromApi}
                disabled={loading || reloading}
              >
                {reloading ? t.btnReloadingApi : t.btnReloadApi}
              </button>
            </div>
          </section>

          {showMap && (
            <section
              ref={mapSectionRef}
              className="map-panel glass-card morph-reveal"
            >
              <div className="map-panel-header">
                <div>
                  <h2>🗺️ {t.mapTitle}</h2>
                  <p className="map-panel-sub">{t.mapSubtitle}</p>
                </div>
                <button
                  type="button"
                  className="btn-tiny-ghost"
                  onClick={() => setShowMap(false)}
                >
                  ✕
                </button>
              </div>

              <MapView
                selectedLocation={selectedLocation}
                onLocationChange={setSelectedLocation}
                focusLocation={focusMapLocation}
                postsWithLocation={postsWithLocation}
                colorMode={effectiveColorMode}
                t={t}
              />

              <div className="map-selection-bar">
                {selectedLocation ? (
                  <div className="map-selected-coords">
                    <span className="coord-pin">📍</span>
                    <div>
                      <strong>
                        {t.mapSelected}:{" "}
                        {selectedLocation.label
                          ? `${selectedLocation.label} • `
                          : ""}
                        {selectedLocation.lat.toFixed(5)},{" "}
                        {selectedLocation.lng.toFixed(5)}
                      </strong>
                    </div>
                  </div>
                ) : (
                  <p className="map-click-hint">👆 {t.mapHint}</p>
                )}

                {selectedLocation && (
                  <div className="map-location-actions">
                    <button
                      type="button"
                      className="btn-attach-location"
                      onClick={() => handleUseLocationForPost()}
                    >
                      {t.useLocationBtn}
                    </button>
                  </div>
                )}
              </div>
            </section>
          )}

          {showForm && (
            <div ref={formSectionRef} className="form-wrapper">
              {sending && (
                <p className="status-banner status-loading" role="status">
                  {t.sendingPost}
                </p>
              )}
              {sendError && (
                <p className="status-banner status-error" role="alert">
                  ⚠️ {sendError}.
                </p>
              )}
              <CreatePostForm
                onAddPost={handleAddPost}
                currentUser={currentUser}
                sending={sending}
                attachedLocation={attachedLocation}
                onClearAttachedLocation={() => setAttachedLocation(null)}
                onOpenMapPicker={() => {
                  setShowMap(true);
                  setTimeout(() => {
                    mapSectionRef.current?.scrollIntoView({
                      behavior: "smooth",
                      block: "center",
                    });
                  }, 80);
                }}
                onNotify={showInfoToast}
                lang={lang}
                t={t}
              />
            </div>
          )}

          <section
            className="filter-bar glass-card stagger-item"
            style={{ "--stagger": 3 }}
          >
            <input
              type="search"
              className="search-input"
              placeholder={t.searchPlaceholder}
              value={keyword}
              onChange={(e) => {
                setKeyword(e.target.value);
                setCurrentPage(1);
              }}
            />
            <div className="filter-row">
              <div className="chips">
                {["Tất cả", ...TOPICS].map((tp) => (
                  <button
                    key={tp}
                    type="button"
                    className={selectedTopic === tp ? "chip active" : "chip"}
                    onClick={() => {
                      runWithMorphTransition(() => {
                        setSelectedTopic(tp);
                        setCurrentPage(1);
                      });
                    }}
                  >
                    {tp === "Tất cả" ? t.allTopics : tp}
                  </button>
                ))}
              </div>
            </div>
            <div className="filter-row filter-controls-bottom">
              <div className="toggle-checks">
                <label className="liked-only">
                  <input
                    type="checkbox"
                    checked={likedOnly}
                    onChange={(e) => {
                      setLikedOnly(e.target.checked);
                      setCurrentPage(1);
                    }}
                  />
                  {t.likedOnly}
                </label>
                <label className="liked-only">
                  <input
                    type="checkbox"
                    checked={savedOnly}
                    onChange={(e) => {
                      setSavedOnly(e.target.checked);
                      setCurrentPage(1);
                    }}
                  />
                  {t.savedOnly}
                </label>
                <label className="liked-only">
                  <input
                    type="checkbox"
                    checked={withLocationOnly}
                    onChange={(e) => {
                      setWithLocationOnly(e.target.checked);
                      setCurrentPage(1);
                    }}
                  />
                  {t.withLocationOnly}
                </label>
                <label className="liked-only">
                  <input
                    type="checkbox"
                    checked={withPollOnly}
                    onChange={(e) => {
                      setWithPollOnly(e.target.checked);
                      setCurrentPage(1);
                    }}
                  />
                  {t.withPollOnly}
                </label>
              </div>

              <div className="select-sorts">
                <select
                  aria-label="Sắp xếp bài viết"
                  value={sortBy}
                  onChange={(e) => {
                    setSortBy(e.target.value);
                    setCurrentPage(1);
                  }}
                >
                  <option value="newest">{t.sortNewest}</option>
                  <option value="likes">{t.sortLikes}</option>
                  <option value="comments">{t.sortComments}</option>
                </select>
                <select
                  aria-label="Số bài mỗi trang"
                  value={pageSize}
                  onChange={(e) => {
                    setPageSize(Number(e.target.value));
                    setCurrentPage(1);
                  }}
                >
                  <option value={4}>4 {t.perPage}</option>
                  <option value={6}>6 {t.perPage}</option>
                  <option value={12}>12 {t.perPage}</option>
                </select>
                {hasFilter && (
                  <button
                    type="button"
                    className="btn-secondary btn-small"
                    onClick={handleClearFilters}
                  >
                    {t.clearFilters}
                  </button>
                )}
              </div>
            </div>
          </section>

          {loading && (
            <p className="status-banner status-loading" role="status">
              {t.loadingApi}
            </p>
          )}
          {reloading && (
            <p className="status-banner status-loading" role="status">
              {t.reloadingApi}
            </p>
          )}
          {error && (
            <p className="status-banner status-error" role="alert">
              ⚠️ {error}. {t.usingSampleData}
            </p>
          )}

          <div className="feed-summary">
            <p className="feed-counter">
              {filteredPosts.length > 0
                ? `${t.showingRange} ${startIndex + 1}–${endIndex} / ${
                    filteredPosts.length
                  } ${t.postsUnit} (${t.pageUnit} ${safePage}/${totalPages})`
                : `0 / ${posts.length} ${t.postsUnit}`}
            </p>
            <div className="source-stats">
              {apiPostCount > 0 ? (
                <span className="source-pill source-api">
                  🌐 {t.apiSource}: <strong>{apiPostCount}</strong>
                </span>
              ) : (
                !loading && (
                  <span className="source-pill source-empty">
                    🌐 {t.noApiSource}
                  </span>
                )
              )}
              {localPostCount > 0 && (
                <span className="source-pill source-local">
                  🍃 {t.localSource}: <strong>{localPostCount}</strong>
                </span>
              )}
              {postsWithLocation.length > 0 && (
                <span className="source-pill source-map">
                  📍 Check-in: <strong>{postsWithLocation.length}</strong>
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
                savedIds={savedIds}
                onReact={handleReact}
                onSendHongBao={handleSendHongBao}
                onVotePoll={handleVotePoll}
                onDelete={handleDelete}
                onAddComment={handleAddComment}
                onShare={handleShare}
                onToggleSave={handleToggleSave}
                onTogglePin={handleTogglePin}
                onBoostPost={handleBoostPost}
                onViewOnMap={handleViewPostOnMap}
                lang={lang}
                t={t}
              />
              <Pagination
                currentPage={safePage}
                totalPages={totalPages}
                onPageChange={handlePageChange}
              />
            </>
          )}
        </main>

        <RightSidebar
          totalPosts={posts.length}
          totalLikes={totalLikes}
          liveEvents={liveEvents}
          joinedRoomId={joinedRoomId}
          onToggleJoinRoom={(roomId) =>
            setJoinedRoomId((cur) => (cur === roomId ? null : roomId))
          }
          claimedOffers={claimedOffers}
          onClaimOffer={handleClaimOffer}
          onTriggerBoost={() => {
            if (paginatedPosts[0]) {
              handleBoostPost(paginatedPosts[0].id);
            } else {
              showInfoToast(t.boostSuccessToast);
            }
          }}
          onSelectTopic={(tp) => {
            runWithMorphTransition(() => {
              setSelectedTopic(tp);
              setActiveTab("feed");
              setCurrentPage(1);
            });
          }}
          users={users}
          currentUser={currentUser}
          onOpenChat={setActiveChatPeer}
          onPokeUser={handlePokeUser}
          lang={lang}
          t={t}
        />
      </div>

      {activeChatPeer && (
        <MiniChat
          peer={activeChatPeer}
          selectedLocation={selectedLocation}
          onClose={() => setActiveChatPeer(null)}
          t={t}
        />
      )}

      {toast && (
        <div className="toast morph-toast" role="status">
          <span>{toast.type === "undo" ? t.postDeleted : toast.message}</span>
          {toast.type === "undo" && (
            <button type="button" onClick={handleUndo}>
              {t.undo}
            </button>
          )}
        </div>
      )}

      <Footer
        t={t}
        onSelectTab={handleSelectTab}
        selectedLocation={selectedLocation}
        onLocationChange={setSelectedLocation}
        onUseLocationForPost={handleUseLocationForPost}
        onExpandMainMap={() => handleSelectTab("map")}
        onOpenCommandPalette={() => setCmdOpen(true)}
      />
    </div>
  );
}

export default App;
