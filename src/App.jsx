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
import BusinessStudio from "./components/BusinessStudio";
import AdminPanel from "./components/AdminPanel";
import MobileNav from "./components/MobileNav";
import Footer from "./components/Footer";
import Login from "./components/Login";
import {
  INITIAL_DANMAKU,
  initialPosts,
  initialStories,
  LIVE_AUDIO_ROOMS,
  LIVE_PULSE_TEMPLATES,
} from "./data/posts";
import {
  getRealTimeColorMode,
  getRealTimeSeason,
  SEASON_META,
  translations,
} from "./data/i18n";
import { extraTranslations } from "./data/i18n-extra";
import { getPosts, sendPost } from "./services/postService";
import { getDiscoverPosts } from "./services/discoverService";
import {
  FOUNDER_ID,
  getAllUsers,
  loadAccounts,
  loadRoleOverrides,
  saveAccounts,
  saveRoleOverrides,
} from "./services/authService";
import { getEmailConfig, saveEmailConfig } from "./services/emailService";
import "./App.css";

const SESSION_KEY = "dadiep-cac-session-v2";
const STORAGE_KEY = "dadiep-cac-posts-v4-3";
const SAVED_KEY = "dadiep-cac-saved-v4-1";
const LANG_KEY = "dadiep-cac-lang";
const THEME_KEY = "letters-social-theme-setting";
const SEASON_KEY = "letters-social-season-setting";
const ALL = "Tất cả";

function runWithMorphTransition(fn) {
  if (typeof document !== "undefined" && typeof document.startViewTransition === "function") {
    document.startViewTransition(() => fn());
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
      ? parsed.filter((post) => !isApiPost(post) && post.source !== "discover")
      : initialPosts;
  } catch {
    return initialPosts;
  }
}

function loadSavedIds() {
  try {
    const parsed = JSON.parse(localStorage.getItem(SAVED_KEY) || "[]");
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function mergeApiPosts(currentPosts, apiPosts) {
  const existingApiById = new Map(currentPosts.filter(isApiPost).map((p) => [p.id, p]));
  const localPosts = currentPosts.filter((p) => !isApiPost(p));
  const seen = new Set();
  const merged = [];
  for (const apiPost of apiPosts) {
    if (seen.has(apiPost.id)) continue;
    seen.add(apiPost.id);
    const existing = existingApiById.get(apiPost.id);
    merged.push(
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
  return [...localPosts, ...merged];
}

function getInitials(name) {
  if (name.includes("夜葉")) return "夜葉";
  const clean = name.replace(/\(.*\)/g, "").trim();
  const parts = clean.split(/\s+/);
  return (parts.length > 1 ? parts[0][0] + parts[parts.length - 1][0] : parts[0].slice(0, 2)).toUpperCase();
}

function App() {
  const [posts, setPosts] = useState(loadLocalPosts);
  const [discoverPosts, setDiscoverPosts] = useState([]);
  const [discoverLoading, setDiscoverLoading] = useState(false);
  const [stories, setStories] = useState(initialStories);
  const [savedIds, setSavedIds] = useState(loadSavedIds);
  const [claimedOffers, setClaimedOffers] = useState([]);
  const [bonusXp, setBonusXp] = useState(0);

  // Tài khoản thật + phân quyền
  const [accounts, setAccounts] = useState(loadAccounts);
  const [roleOverrides, setRoleOverrides] = useState(loadRoleOverrides);
  const [emailConfig, setEmailConfig] = useState(getEmailConfig);
  const [currentUserId, setCurrentUserId] = useState(() => localStorage.getItem(SESSION_KEY));

  // Ngôn ngữ, mùa, sáng/tối theo thời gian thực
  const [nowTime, setNowTime] = useState(() => new Date());
  const [lang, setLang] = useState(() => localStorage.getItem(LANG_KEY) || "vi");
  const [themeSetting, setThemeSetting] = useState(() => localStorage.getItem(THEME_KEY) || "auto");
  const [seasonSetting, setSeasonSetting] = useState(() => localStorage.getItem(SEASON_KEY) || "auto");

  const [activeTab, setActiveTab] = useState("feed");
  const [cmdOpen, setCmdOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [danmakuEnabled, setDanmakuEnabled] = useState(true);
  const [danmakuItems, setDanmakuItems] = useState(() =>
    INITIAL_DANMAKU.map((text, idx) => ({ id: `dm-init-${idx}`, text, isMine: false }))
  );
  const [liveSimEnabled, setLiveSimEnabled] = useState(true);
  const [liveEvents, setLiveEvents] = useState(() =>
    LIVE_PULSE_TEMPLATES.slice(0, 3).map((item, i) => ({ ...item, id: `ev-init-${i}` }))
  );
  const [joinedRoomId, setJoinedRoomId] = useState(null);

  const [showFeed, setShowFeed] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [showMap, setShowMap] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [selectedLocation, setSelectedLocation] = useState(null);
  const [attachedLocation, setAttachedLocation] = useState(null);
  const [focusMapLocation, setFocusMapLocation] = useState(null);
  const [activeChatPeer, setActiveChatPeer] = useState(null);

  const [selectedTopic, setSelectedTopic] = useState(ALL);
  const [likedOnly, setLikedOnly] = useState(false);
  const [savedOnly, setSavedOnly] = useState(false);
  const [withLocationOnly, setWithLocationOnly] = useState(false);
  const [withPollOnly, setWithPollOnly] = useState(false);
  const [keyword, setKeyword] = useState("");
  const [sortBy, setSortBy] = useState("newest");
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(6);

  const [toast, setToast] = useState(null);

  const [loading, setLoading] = useState(true);
  const [reloading, setReloading] = useState(false);
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState("");

  const reloadControllerRef = useRef(null);
  const discoverControllerRef = useRef(null);
  const mapSectionRef = useRef(null);
  const formSectionRef = useRef(null);
  const liveStepRef = useRef(3);

  const t = { ...(translations[lang] || translations.vi), ...(extraTranslations[lang] || extraTranslations.vi) };
  const effectiveSeason = seasonSetting === "auto" ? getRealTimeSeason(nowTime) : seasonSetting;
  const effectiveColorMode = themeSetting === "auto" ? getRealTimeColorMode(nowTime) : themeSetting;

  const allUsers = getAllUsers(accounts, roleOverrides);
  const currentUser = allUsers.find((u) => u.id === currentUserId);
  const isAdmin = currentUser?.access === "admin";

  useEffect(() => {
    const interval = setInterval(() => setNowTime(new Date()), 20000);
    return () => clearInterval(interval);
  }, []);

  // Hoạt động trực tiếp chỉ chạy cho Admin
  useEffect(() => {
    if (!liveSimEnabled || !isAdmin) return;
    const interval = setInterval(() => {
      const tpl = LIVE_PULSE_TEMPLATES[liveStepRef.current % LIVE_PULSE_TEMPLATES.length];
      liveStepRef.current += 1;
      setLiveEvents((prev) => [{ ...tpl, id: `ev-${Date.now()}` }, ...prev.slice(0, 4)]);
    }, 9500);
    return () => clearInterval(interval);
  }, [liveSimEnabled, isAdmin]);

  useEffect(() => {
    function handleGlobalKeys(e) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCmdOpen((v) => !v);
      }
    }
    window.addEventListener("keydown", handleGlobalKeys);
    return () => window.removeEventListener("keydown", handleGlobalKeys);
  }, []);

  useEffect(() => {
    document.documentElement.dataset.season = effectiveSeason;
    document.documentElement.dataset.theme = effectiveColorMode;
    document.documentElement.lang = lang === "zh" ? "zh-CN" : lang;
  }, [effectiveSeason, effectiveColorMode, lang]);

  // REST API (Buổi 8)
  useEffect(() => {
    const controller = new AbortController();
    async function loadPosts() {
      try {
        setLoading(true);
        setError("");
        const apiPosts = await getPosts(controller.signal);
        setPosts((current) => mergeApiPosts(current, apiPosts));
      } catch (err) {
        if (err.name !== "AbortError") setError(err.message || "Không tải được bài viết");
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }
    loadPosts();
    return () => controller.abort();
  }, []);

  // Bảng tin Khám phá — chủ đề ngẫu nhiên mỗi lần mở
  useEffect(() => {
    const controller = new AbortController();
    getDiscoverPosts(controller.signal)
      .then(setDiscoverPosts)
      .catch(() => {});
    return () => controller.abort();
  }, []);

  useEffect(() => {
    return () => {
      reloadControllerRef.current?.abort();
      discoverControllerRef.current?.abort();
    };
  }, []);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(posts.filter((p) => !isApiPost(p))));
    const sMeta = SEASON_META[effectiveSeason];
    document.title = `${t.brandName} • ${t.brandHanzi} • ${(sMeta[lang] || sMeta.vi).name}`;
  }, [posts, effectiveSeason, lang, t.brandName, t.brandHanzi]);

  useEffect(() => {
    localStorage.setItem(SAVED_KEY, JSON.stringify(savedIds));
  }, [savedIds]);

  useEffect(() => {
    saveAccounts(accounts);
  }, [accounts]);

  useEffect(() => {
    saveRoleOverrides(roleOverrides);
  }, [roleOverrides]);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 4200);
    return () => clearTimeout(timer);
  }, [toast]);

  function showInfoToast(message) {
    setToast({ type: "info", message });
  }

  function handleSetLang(next) {
    runWithMorphTransition(() => {
      setLang(next);
      localStorage.setItem(LANG_KEY, next);
    });
  }

  function handleCycleLang() {
    const order = ["vi", "zh", "en"];
    handleSetLang(order[(order.indexOf(lang) + 1) % order.length]);
  }

  function handleSetTheme(next) {
    runWithMorphTransition(() => {
      setThemeSetting(next);
      localStorage.setItem(THEME_KEY, next);
    });
  }

  function handleCycleTheme() {
    const order = ["auto", "light", "dark"];
    handleSetTheme(order[(order.indexOf(themeSetting) + 1) % order.length]);
  }

  function handleChangeSeason(next) {
    runWithMorphTransition(() => {
      setSeasonSetting(next);
      localStorage.setItem(SEASON_KEY, next);
    });
  }

  function handleLogin(id) {
    localStorage.setItem(SESSION_KEY, id);
    setCurrentUserId(id);
    setActiveTab("feed");
  }

  function handleRegister(account) {
    setAccounts((prev) => [...prev, account]);
    handleLogin(account.id);
    showInfoToast(t.registerSuccess);
  }

  function handleLogout() {
    localStorage.removeItem(SESSION_KEY);
    setCurrentUserId(null);
    setShowForm(false);
    setDrawerOpen(false);
    setSendError("");
  }

  function handleChangeAccess(userId, access) {
    if (userId === FOUNDER_ID && access !== "admin") {
      showInfoToast(t.cantDemoteFounder);
      return;
    }
    if (accounts.some((a) => a.id === userId)) {
      setAccounts((prev) => prev.map((a) => (a.id === userId ? { ...a, access } : a)));
    } else {
      setRoleOverrides((prev) => ({ ...prev, [userId]: access }));
    }
    showInfoToast(t.roleChanged);
  }

  function handleDeleteAccount(userId) {
    setAccounts((prev) => prev.filter((a) => a.id !== userId));
    showInfoToast(t.accountDeleted);
  }

  function handleSaveEmailConfig(cfg) {
    saveEmailConfig(cfg);
    setEmailConfig(getEmailConfig());
    showInfoToast(t.cfgSaved);
  }

  function scrollToRef(ref) {
    setTimeout(() => ref.current?.scrollIntoView({ behavior: "smooth", block: "center" }), 80);
  }

  function handleSelectTab(tab) {
    if (tab === "admin" && !isAdmin) return;
    setDrawerOpen(false);
    runWithMorphTransition(() => {
      setActiveTab(tab);
      if (tab === "map") {
        setShowMap(true);
        setSavedOnly(false);
        scrollToRef(mapSectionRef);
      } else if (tab === "saved") {
        setSavedOnly(true);
        setShowFeed(true);
        setCurrentPage(1);
      } else if (tab === "feed") {
        setSavedOnly(false);
        setShowFeed(true);
      }
    });
    if (tab !== "map") window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function handleShuffleDiscover() {
    discoverControllerRef.current?.abort();
    const controller = new AbortController();
    discoverControllerRef.current = controller;
    setDiscoverLoading(true);
    try {
      const items = await getDiscoverPosts(controller.signal);
      runWithMorphTransition(() => {
        setDiscoverPosts(items);
        setSelectedTopic(ALL);
        setCurrentPage(1);
      });
    } catch {
      // Bị hủy do bấm liên tục
    } finally {
      if (!controller.signal.aborted) setDiscoverLoading(false);
    }
  }

  // Cập nhật một bài viết dù nằm ở bảng tin chính hay Khám phá
  function updatePostById(id, updater) {
    setPosts((prev) => prev.map((p) => (p.id === id ? updater(p) : p)));
    setDiscoverPosts((prev) => prev.map((p) => (p.id === id ? updater(p) : p)));
  }

  function handleSendDanmaku(text) {
    setDanmakuItems((prev) => [
      { id: `dm-${Date.now()}`, text: `${currentUser.name}: ${text}`, isMine: true },
      ...prev.slice(0, 8),
    ]);
    setBonusXp((x) => x + 15);
  }

  function handleSendHongBao(postId) {
    updatePostById(postId, (p) => ({ ...p, hongbaoCount: (p.hongbaoCount || 0) + 1 }));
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
      if (err.name !== "AbortError") setError(err.message || "Không tải được bài viết");
    } finally {
      if (!controller.signal.aborted) setReloading(false);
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
          ? { lng: attachedLocation.lng, lat: attachedLocation.lat, label: attachedLocation.label || "" }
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
      setSelectedTopic(ALL);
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
    scrollToRef(formSectionRef);
  }

  function handleViewPostOnMap(location) {
    const synced = { ...location, _ts: Date.now() };
    setShowMap(true);
    setActiveTab("map");
    setFocusMapLocation(synced);
    setSelectedLocation(synced);
    scrollToRef(mapSectionRef);
  }

  function handleFlyToLandmark(lm) {
    handleViewPostOnMap({ lng: lm.lng, lat: lm.lat, label: lm.name });
  }

  function handleReact(postId, reactionId = "like") {
    updatePostById(postId, (post) => {
      const alreadyLiked = post.likedBy.includes(currentUser.id);
      const currentReaction = post.reactionsByUser?.[currentUser.id] || (alreadyLiked ? "like" : "");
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
        likedBy: alreadyLiked ? post.likedBy : [...post.likedBy, currentUser.id],
        reactionsByUser: nextReactions,
      };
    });
  }

  function handleVotePoll(postId, optionId) {
    updatePostById(postId, (post) => {
      if (!post.poll) return post;
      const options = post.poll.options.map((opt) => {
        const votes = opt.votes.filter((uid) => uid !== currentUser.id);
        if (opt.id === optionId && !opt.votes.includes(currentUser.id)) votes.push(currentUser.id);
        return { ...opt, votes };
      });
      return { ...post, poll: { ...post.poll, options } };
    });
  }

  function handleAddComment(postId, text) {
    const newComment = {
      id: `cmt-${Date.now()}`,
      authorId: currentUser.id,
      author: currentUser.name,
      text,
      createdAt: Date.now(),
    };
    updatePostById(postId, (p) => ({ ...p, comments: [...(p.comments || []), newComment] }));
  }

  function handleShare(postId) {
    updatePostById(postId, (p) => ({ ...p, shares: (p.shares || 0) + 1 }));
    showInfoToast(t.linkCopied);
  }

  function handleToggleSave(postId) {
    setSavedIds((prev) => (prev.includes(postId) ? prev.filter((id) => id !== postId) : [...prev, postId]));
  }

  function handleTogglePin(postId) {
    runWithMorphTransition(() => updatePostById(postId, (p) => ({ ...p, isPinned: !p.isPinned })));
  }

  function handleBoostPost(postId) {
    updatePostById(postId, (p) => ({ ...p, isSponsored: true }));
    showInfoToast(t.boostSuccessToast);
  }

  function handleClaimOffer(offerId) {
    setClaimedOffers((prev) => (prev.includes(offerId) ? prev : [...prev, offerId]));
    showInfoToast(t.orderSuccessToast);
  }

  function handlePokeUser(person) {
    showInfoToast(`${t.pokedToast} ${person.name}!`);
  }

  function handleAddStory(title) {
    const palettes = [
      "linear-gradient(160deg, #0b1220 0%, #0f3b34 55%, #0f9f7a 100%)",
      "linear-gradient(160deg, #1f1030 0%, #7c2d4a 55%, #e11d48 100%)",
      "linear-gradient(160deg, #0b1a2e 0%, #1e3a5f 55%, #d4a72c 100%)",
    ];
    setStories((prev) => [
      {
        id: `st-${Date.now()}`,
        author: currentUser.name,
        avatarBg: "#0f9f7a",
        badge: "✨",
        title,
        gradient: palettes[prev.length % palettes.length],
        time: "Vừa xong",
      },
      ...prev,
    ]);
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

  function handleSelectTopic(tp) {
    runWithMorphTransition(() => {
      setSelectedTopic(tp);
      setActiveTab("feed");
      setCurrentPage(1);
    });
  }

  function handleClearFilters() {
    runWithMorphTransition(() => {
      setSelectedTopic(ALL);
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
    runWithMorphTransition(() => setCurrentPage(nextPage));
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  if (!currentUser) {
    return (
      <Login
        allUsers={allUsers}
        onLogin={handleLogin}
        onRegister={handleRegister}
        emailConfig={emailConfig}
        effectiveSeason={effectiveSeason}
        effectiveColorMode={effectiveColorMode}
        onCycleTheme={handleCycleTheme}
        lang={lang}
        onCycleLang={handleCycleLang}
        t={t}
      />
    );
  }

  const allPosts = [...posts, ...discoverPosts];
  const query = keyword.trim().toLowerCase();
  const filteredPosts = allPosts
    .filter(
      (post) =>
        (selectedTopic === ALL || post.topic === selectedTopic) &&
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
      if (Boolean(a.isPinned) !== Boolean(b.isPinned)) return a.isPinned ? -1 : 1;
      if (sortBy === "likes") return b.likedBy.length - a.likedBy.length;
      if (sortBy === "comments") return (b.comments?.length || 0) - (a.comments?.length || 0);
      return b.createdAt - a.createdAt;
    });

  // Thanh chủ đề tự sinh từ bài viết (giống thanh chip của YouTube)
  const topicChips = [ALL, ...Array.from(new Set(allPosts.map((p) => p.topic).filter(Boolean)))].slice(0, 16);

  const hasFilter =
    selectedTopic !== ALL || likedOnly || savedOnly || withLocationOnly || withPollOnly || query !== "";

  const totalLikes = posts.reduce((sum, p) => sum + p.likedBy.length, 0);
  const apiPostCount = posts.filter(isApiPost).length;
  const localPostCount = posts.length - apiPostCount;
  const postsWithLocation = posts.filter((p) => Boolean(p.location));
  const userPostCount = posts.filter((p) => p.authorId === currentUser.id).length;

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
          ? "欢迎来到夜葉閣！点击 🎲 随机话题 发现新内容。"
          : lang === "en"
          ? "Welcome to Da Diep Cac! Tap 🎲 Random topics to discover more."
          : "Chào mừng đến Dạ Diệp Các! Bấm 🎲 Chủ đề ngẫu nhiên để khám phá thêm.",
      time: "Vừa xong",
    },
    {
      id: "n2",
      icon: "🗺️",
      text:
        lang === "zh"
          ? "页脚的迷你地图与主地图实时同步。"
          : lang === "en"
          ? "The Footer mini-map stays in sync with the main map."
          : "Bản đồ nhỏ ở cuối trang luôn đồng bộ với bản đồ chính.",
      time: "Buổi 9",
    },
  ];

  const sidebarProps = { lang, t };
  const leftSidebar = (
    <LeftSidebar
      {...sidebarProps}
      currentUser={currentUser}
      isAdmin={isAdmin}
      allUsers={allUsers}
      userPostCount={userPostCount}
      totalLikes={totalLikes}
      bonusXp={bonusXp}
      checkinCount={postsWithLocation.length}
      savedCount={savedIds.length}
      activeTab={activeTab}
      onSelectTab={handleSelectTab}
      onNotify={showInfoToast}
      effectiveSeason={effectiveSeason}
      seasonSetting={seasonSetting}
      onChangeSeason={handleChangeSeason}
    />
  );
  const rightSidebar = (
    <RightSidebar
      {...sidebarProps}
      isAdmin={isAdmin}
      liveSimEnabled={liveSimEnabled}
      liveEvents={liveEvents}
      joinedRoomId={joinedRoomId}
      onToggleJoinRoom={(roomId) => setJoinedRoomId((cur) => (cur === roomId ? null : roomId))}
      onSelectTopic={(tp) => {
        setDrawerOpen(false);
        handleSelectTopic(tp);
      }}
      users={allUsers}
      currentUser={currentUser}
      onOpenChat={(p) => {
        setDrawerOpen(false);
        setActiveChatPeer(p);
      }}
      onPokeUser={handlePokeUser}
    />
  );

  return (
    <div className="app-viewport">
      <CommandPalette
        isOpen={cmdOpen}
        onClose={() => setCmdOpen(false)}
        onNewPost={() => {
          setShowForm(true);
          scrollToRef(formSectionRef);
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
        currentUser={currentUser}
        isAdmin={isAdmin}
        onLogout={handleLogout}
        lang={lang}
        onSetLang={handleSetLang}
        onCycleLang={handleCycleLang}
        themeSetting={themeSetting}
        effectiveColorMode={effectiveColorMode}
        onSetTheme={handleSetTheme}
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
        {leftSidebar}

        <main className="feed-column">
          {activeTab === "feed" && (
            <>
              <DanmakuBanner
                items={danmakuItems}
                enabled={danmakuEnabled}
                onSendDanmaku={handleSendDanmaku}
                t={t}
              />
              <StoriesBar stories={stories} currentUser={currentUser} onAddStory={handleAddStory} t={t} />
            </>
          )}

          {activeTab === "rooms" && (
            <section className="glass-card market-hero-panel morph-reveal">
              <div className="market-hero-head">
                <h2>{t.liveRoomsTitle}</h2>
                <button type="button" className="btn-secondary btn-small" onClick={() => handleSelectTab("feed")}>
                  ✕
                </button>
              </div>
              <div className="rooms-stage-grid">
                {LIVE_AUDIO_ROOMS.map((room) => {
                  const isJoined = joinedRoomId === room.id;
                  const title = lang === "zh" ? room.titleZh : lang === "en" ? room.titleEn : room.titleVi;
                  return (
                    <div key={room.id} className={isJoined ? "room-item active" : "room-item"}>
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
                          🎧 {room.listeners + (isJoined ? 1 : 0)} {t.listeningCount}
                        </small>
                        <button
                          type="button"
                          className={isJoined ? "btn-room-join joined" : "btn-room-join"}
                          onClick={() => setJoinedRoomId((cur) => (cur === room.id ? null : room.id))}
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
            <BusinessStudio
              totalPosts={posts.length}
              totalLikes={totalLikes}
              claimedOffers={claimedOffers}
              onClaimOffer={handleClaimOffer}
              onTriggerBoost={() =>
                paginatedPosts[0] ? handleBoostPost(paginatedPosts[0].id) : showInfoToast(t.boostSuccessToast)
              }
              onClose={() => handleSelectTab("feed")}
              lang={lang}
              t={t}
            />
          )}

          {activeTab === "admin" && isAdmin && (
            <AdminPanel
              allUsers={allUsers}
              currentUser={currentUser}
              liveEvents={liveEvents}
              liveSimEnabled={liveSimEnabled}
              onChangeAccess={handleChangeAccess}
              onDeleteAccount={handleDeleteAccount}
              emailConfig={emailConfig}
              onSaveEmailConfig={handleSaveEmailConfig}
              onNotify={showInfoToast}
              onClose={() => handleSelectTab("feed")}
              lang={lang}
              t={t}
            />
          )}

          <section className="glass-card composer-trigger-card">
            <div className="composer-top-row">
              <span className="composer-avatar">{getInitials(currentUser.name)}</span>
              <button
                type="button"
                className="composer-fake-input"
                onClick={() => {
                  setShowForm(true);
                  setSendError("");
                }}
              >
                {currentUser.name.replace(/\(.*\)/g, "").trim()} {t.mindPlaceholder}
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
                className="btn-reload"
                onClick={handleReloadFromApi}
                disabled={loading || reloading}
              >
                {reloading ? t.btnReloadingApi : t.btnReloadApi}
              </button>
            </div>
          </section>

          {showMap && (
            <section ref={mapSectionRef} className="map-panel glass-card morph-reveal">
              <div className="map-panel-header">
                <div>
                  <h2>🗺️ {t.mapTitle}</h2>
                  <p className="map-panel-sub">{t.mapSubtitle}</p>
                </div>
                <button type="button" className="btn-tiny-ghost" onClick={() => setShowMap(false)}>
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
                  <strong className="map-selected-coords">
                    📍 {t.mapSelected}: {selectedLocation.label ? `${selectedLocation.label} • ` : ""}
                    {selectedLocation.lat.toFixed(5)}, {selectedLocation.lng.toFixed(5)}
                  </strong>
                ) : (
                  <p className="map-click-hint">👆 {t.mapHint}</p>
                )}
                {selectedLocation && (
                  <button type="button" className="btn-attach-location" onClick={() => handleUseLocationForPost()}>
                    {t.useLocationBtn}
                  </button>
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
                  scrollToRef(mapSectionRef);
                }}
                onNotify={showInfoToast}
                lang={lang}
                t={t}
              />
            </div>
          )}

          {/* Thanh chủ đề kiểu YouTube (dính dưới header) */}
          <div className="topic-chipbar">
            <button
              type="button"
              className="chip chip-shuffle"
              onClick={handleShuffleDiscover}
              disabled={discoverLoading}
            >
              {discoverLoading ? "⏳" : t.discoverShuffle}
            </button>
            <div className="chip-scroll">
              {topicChips.map((tp) => (
                <button
                  key={tp}
                  type="button"
                  className={selectedTopic === tp ? "chip active" : "chip"}
                  onClick={() => handleSelectTopic(tp)}
                >
                  {tp === ALL ? t.allTopics : tp}
                </button>
              ))}
            </div>
            <button
              type="button"
              className={showFilters || hasFilter ? "chip chip-filter active" : "chip chip-filter"}
              onClick={() => setShowFilters((v) => !v)}
            >
              {t.filterToggle}
            </button>
          </div>

          {showFilters && (
            <section className="filter-bar glass-card morph-reveal">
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
              <div className="filter-row filter-controls-bottom">
                <div className="toggle-checks">
                  {[
                    [likedOnly, setLikedOnly, t.likedOnly],
                    [savedOnly, setSavedOnly, t.savedOnly],
                    [withLocationOnly, setWithLocationOnly, t.withLocationOnly],
                    [withPollOnly, setWithPollOnly, t.withPollOnly],
                  ].map(([val, setter, label]) => (
                    <label key={label} className="liked-only">
                      <input
                        type="checkbox"
                        checked={val}
                        onChange={(e) => {
                          setter(e.target.checked);
                          setCurrentPage(1);
                        }}
                      />
                      {label}
                    </label>
                  ))}
                </div>
                <div className="select-sorts">
                  <select
                    aria-label={t.sortNewest}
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
                    aria-label={t.perPage}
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
                    <button type="button" className="btn-secondary btn-small" onClick={handleClearFilters}>
                      {t.clearFilters}
                    </button>
                  )}
                </div>
              </div>
            </section>
          )}

          {loading && (
            <p className="status-banner status-loading" role="status">
              {t.loadingApi}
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
                ? `${t.showingRange} ${startIndex + 1}–${endIndex} / ${filteredPosts.length} ${t.postsUnit}`
                : `0 / ${allPosts.length} ${t.postsUnit}`}
            </p>
            <div className="source-stats">
              {apiPostCount > 0 && (
                <span className="source-pill source-api">
                  🌐 API: <strong>{apiPostCount}</strong>
                </span>
              )}
              <span className="source-pill source-local">
                🍃 {t.localSource}: <strong>{localPostCount}</strong>
              </span>
              {discoverPosts.length > 0 && (
                <span className="source-pill source-map">
                  🎲 {t.discoverSource}: <strong>{discoverPosts.length}</strong>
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
              <Pagination currentPage={safePage} totalPages={totalPages} onPageChange={handlePageChange} />
            </>
          )}
        </main>

        {rightSidebar}
      </div>

      {/* Menu ngăn kéo trên điện thoại */}
      {drawerOpen && (
        <>
          <div className="mobile-drawer-backdrop" onClick={() => setDrawerOpen(false)} aria-hidden="true" />
          <div className="mobile-drawer" role="dialog" aria-label={t.menuLabel}>
            <button type="button" className="drawer-close" onClick={() => setDrawerOpen(false)}>
              ✕
            </button>
            {leftSidebar}
            {rightSidebar}
          </div>
        </>
      )}

      <MobileNav
        activeTab={activeTab}
        onSelectTab={handleSelectTab}
        onOpenMenu={() => setDrawerOpen(true)}
        t={t}
      />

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
