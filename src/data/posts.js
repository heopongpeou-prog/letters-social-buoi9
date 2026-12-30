const MIN = 60 * 1000;
const HOUR = 60 * MIN;
const now = Date.now();

export const users = [
  { id: "u0", name: "Dạ Diệp (夜葉)", username: "dadiep", password: "123456", role: "Các Chủ Sáng Lập • Founder", online: true, xp: 2680 },
  { id: "u1", name: "Nguyễn Minh Anh", username: "minhanh", password: "123456", role: "Product Lead • ITC", online: true, xp: 1480 },
  { id: "u2", name: "Trần Quốc Bảo", username: "quocbao", password: "123456", role: "UI/UX Designer", online: true, xp: 1360 },
  { id: "u3", name: "Lê Hoài Nam", username: "hoainam", password: "123456", role: "Frontend Engineer", online: true, xp: 1210 },
  { id: "u4", name: "Phạm Thu Hà", username: "thuha", password: "123456", role: "React Specialist", online: false, xp: 990 },
  { id: "u5", name: "Võ Gia Huy", username: "giahuy", password: "123456", role: "Fullstack Creator", online: true, xp: 1150 },
  { id: "u6", name: "Đặng Khánh Linh", username: "khanhlinh", password: "123456", role: "JS Enthusiast", online: true, xp: 910 },
  { id: "u7", name: "Bùi Tuấn Kiệt", username: "tuankiet", password: "123456", role: "Community Host", online: false, xp: 950 },
  { id: "u8", name: "Hoàng Mai Phương", username: "maiphuong", password: "123456", role: "Content Creator", online: true, xp: 1450 },
];

export const STATUS_BUBBLES = [
  { id: "s1", icon: "💻", vi: "Đang làm bài tập React + Mapbox", zh: "正在做 React + Mapbox 作业", en: "Working on React + Mapbox" },
  { id: "s2", icon: "☕", vi: "Đang uống cà phê ôn bài", zh: "喝咖啡复习中", en: "Coffee & study session" },
  { id: "s3", icon: "🎧", vi: "Nghe nhạc lofi chạy deadline", zh: "听着 lofi 赶进度", en: "Lo-fi beats & deadline" },
  { id: "s4", icon: "📌", vi: "Cuối tuần rủ nhóm đi học", zh: "周末约自习", en: "Weekend study meetup" },
];

// Bảng chủ đề thịnh hành thực tế (lấy cảm hứng từ Weibo / YouTube)
export const WEIBO_HOT_SEARCH = [
  { id: "hs1", rank: 1, tag: "Học React & Mapbox buổi 9", zhTag: "React 与 Mapbox 实战", topic: "Công nghệ", heat: "12.4K", badge: "HOT", badgeType: "boom" },
  { id: "hs2", rank: 2, tag: "Quán cà phê yên tĩnh có ổ điện", zhTag: "适合自习的咖啡馆推荐", topic: "Đời sống", heat: "9.8K", badge: "新", badgeType: "new" },
  { id: "hs3", rank: 3, tag: "Cách deploy web lên GitHub Pages", zhTag: "GitHub Pages 部署教程", topic: "Học tập", heat: "7.5K", badge: "热", badgeType: "hot" },
  { id: "hs4", rank: 4, tag: "Mẹo chụp ảnh đêm bằng điện thoại", zhTag: "手机夜景拍摄技巧", topic: "Nhiếp ảnh", heat: "5.2K", badge: "荐", badgeType: "rec" },
  { id: "hs5", rank: 5, tag: "Review đồ ăn ngon quanh Quận 1", zhTag: "第一郡美食探店", topic: "Ẩm thực", heat: "4.6K", badge: "热", badgeType: "hot" },
];

// Bình luận bay (lấy cảm hứng từ Bilibili)
export const INITIAL_DANMAKU = [
  "Chào mọi người buổi sáng! Hôm nay học gì thế?",
  "Ai biết quán cà phê nào gần trường có wifi mạnh không?",
  "Vừa deploy xong bài lên GitHub Pages, vui ghê 😄",
  "Bấm Ctrl + K để tìm nhanh địa điểm trên bản đồ nha",
  "Cuối tuần có ai đi chụp ảnh đêm quanh Nguyễn Huệ không?",
  "Nhớ lưu bài viết hay vào mục Đã lưu để xem lại trước khi thi!",
];

export const HCM_LANDMARKS = [
  { id: "itc", name: "Cao đẳng CNTT TP.HCM (ITC)", district: "Tân Phú", lng: 106.63452, lat: 10.77512, tag: "🏫 Học viện" },
  { id: "benthanh", name: "Chợ Bến Thành", district: "Quận 1", lng: 106.69802, lat: 10.77251, tag: "🏛️ Biểu tượng" },
  { id: "nguyenhue", name: "Phố đi bộ Nguyễn Huệ", district: "Quận 1", lng: 106.70351, lat: 10.77438, tag: "🌆 Trung tâm" },
  { id: "dinhdoclap", name: "Dinh Độc Lập", district: "Quận 1", lng: 106.69531, lat: 10.77699, tag: "🌳 Di tích" },
  { id: "landmark81", name: "Vinhomes Landmark 81", district: "Bình Thạnh", lng: 106.72183, lat: 10.79515, tag: "🏙️ Thượng đỉnh" },
  { id: "nhathoducba", name: "Nhà thờ Đức Bà & Bưu điện TP", district: "Quận 1", lng: 106.69901, lat: 10.77978, tag: "🍵 Trà thư" },
];

export const CLASSMATE_RADAR_BEACONS = [
  { id: "rb-0", userId: "u0", name: "Dạ Diệp", status: "Trấn giữ Dạ Diệp Các • 夜葉", lng: 106.7009, lat: 10.7769, color: "#e11d48" },
  { id: "rb-1", userId: "u2", name: "Quốc Bảo", status: "Luyện UI Quốc Triều", lng: 106.70351, lat: 10.77438, color: "#7c3aed" },
  { id: "rb-2", userId: "u8", name: "Mai Phương", status: "Đang viết bài chia sẻ", lng: 106.72183, lat: 10.79515, color: "#db2777" },
  { id: "rb-3", userId: "u3", name: "Hoài Nam", status: "Thực hành Mapbox ITC", lng: 106.63452, lat: 10.77512, color: "#059669" },
];

export const LIVE_AUDIO_ROOMS = [
  {
    id: "room-1",
    titleVi: "Học nhóm: Làm bài React & Mapbox buổi 9",
    titleZh: "小组自习：React 与 Mapbox 第 9 课",
    titleEn: "Study group: React & Mapbox session 9",
    host: "Dạ Diệp",
    listeners: 18,
    avatars: ["DD", "MA", "QB", "+15"],
    liveTag: "LIVE",
  },
  {
    id: "room-2",
    titleVi: "Chia sẻ cách thiết kế giao diện web gọn đẹp",
    titleZh: "网页界面设计经验分享",
    titleEn: "Clean web UI design chat",
    host: "Trần Quốc Bảo",
    listeners: 24,
    avatars: ["QB", "MP", "GH", "+21"],
    liveTag: "UI/UX",
  },
];

export const AI_COPILOT_TEMPLATES = {
  React: [
    "【Dạ Diệp Tâm Đắc 🍃】Dùng useRef giữ tham chiếu Mapbox kết hợp cleanup map.remove() trong useEffect giúp bật tắt bản đồ trăm lần vẫn mượt như lụa! Anh em nhớ kiểm tra kỹ phần này khi nộp bài Buổi 9 nhé ✨ #DạDiệpCác #React19 #MapboxGL",
    "【夜葉笔记 ✨】Kết hợp View Transitions API với kiến trúc Bento Quốc Triều giúp từng cú chuyển Tab êm như nước chảy mây trôi! Thả một Hồng Bao 🧧 nếu bạn thấy mượt nha! #YeYeGe #CleanUI",
  ],
  JavaScript: [
    "【Bí Kíp JS 💡】Khi gọi REST API bằng fetch(), luôn truyền AbortController signal để chủ động thu hồi request cũ — tuyệt kỹ không thể thiếu của mọi Full-Stack Developer! #JavaScript #AsyncAwait",
  ],
  "UI/UX": [
    "Nút Thích khi chưa bấm to rõ để dễ nhận biết, bấm xong thu gọn lại cho gọn gàng. #UIUX #Design",
  ],
  "Công nghệ": [
    "【Check-in Bản Đồ Số 🗺️】Từ nay trên Dạ Diệp Các (夜葉閣), bạn có thể click chọn tọa độ ngay trên khung Bản đồ chữ nhật nhỏ dưới Footer hoặc Radar trung tâm để gắn thẳng địa điểm vào bài đăng! 📍 #Mapbox4_1 #Geospatial",
  ],
  "Chia sẻ học tập": [
    "【Thiệp Mời Trà Thất 🍵】Tối nay Dạ Diệp mở phòng Live ôn tập trọn bộ Buổi 5 → Buổi 9 và hướng dẫn deploy GitHub Pages tự động bằng GitHub Actions. Đạo hữu nào tham gia điểm danh bên dưới nhé! 📚🚀",
  ],
};

export const VISUAL_CARDS = [
  {
    id: "dadiep-card",
    label: "🍃 Ảnh bìa: Dạ Diệp Các",
    gradient: "linear-gradient(135deg, #090d1a 0%, #134e4a 52%, #be123c 100%)",
    badge: "DẠ DIỆP CÁC",
    title: "Dạ Diệp Các — Học tập & Chia sẻ",
    subtitle: "Bảng tin • Bản đồ • Phòng Live • Đa ngôn ngữ",
  },
  {
    id: "mapbox-card",
    label: "🗺️ Họa Quyển: Mapbox GL JS 4.1",
    gradient: "linear-gradient(135deg, #0f172a 0%, #1d4ed8 52%, #06b6d4 100%)",
    badge: "GEOSPATIAL × REACT 19",
    title: "Bản đồ Tương tác & Mini-Map Chữ Nhật Footer",
    subtitle: "Mapbox Marker #e63946 • Geocoding • Đồng bộ tọa độ 2 chiều",
  },
  {
    id: "startup-card",
    label: "🧧 Họa Quyển: Thương Các Tiểu Hồng Thư",
    gradient: "linear-gradient(135deg, #7f1d1d 0%, #e11d48 52%, #d97706 100%)",
    badge: "REDNOTE × WEIBO COMMERCE",
    title: "Hệ sinh thái Đẩy Nhiệt & Đả Thưởng Hồng Bao",
    subtitle: "Bảng Nhiệt Sưu [爆] • ROI Simulator • Chuyển đổi từ Check-in",
  },
];

export const MOOD_OPTIONS = [
  { id: "excited", icon: "🍃", vi: "đang thưởng trà code đêm", zh: "夜阑品茗编码中", en: "coding under night leaves" },
  { id: "creative", icon: "✨", vi: "đang khai mở linh cảm", zh: "灵感爆棚创作中", en: "channeling inspiration" },
  { id: "coffee", icon: "🍵", vi: "đang đàm đạo tại Trà Thất", zh: "茶室论道会友中", en: "hosting at the Tea Pavilion" },
  { id: "business", icon: "🧧", vi: "đang khai trương Thương Các", zh: "商业热推冲榜中", en: "igniting commerce heat" },
];

function p(id, authorId, topic, ago, content, likedBy, extra = {}) {
  const author = users.find((u) => u.id === authorId)?.name || "Dạ Diệp (夜葉)";
  return {
    id,
    authorId,
    author,
    topic,
    createdAt: now - ago,
    content,
    likedBy,
    reactionsByUser: extra.reactionsByUser || {},
    hongbaoCount: extra.hongbaoCount || 0,
    comments: extra.comments || [],
    shares: extra.shares || 0,
    isPinned: Boolean(extra.isPinned),
    isSponsored: Boolean(extra.isSponsored),
    mood: extra.mood || "",
    visualCardId: extra.visualCardId || "",
    imageUrl: extra.imageUrl || "",
    location: extra.location || null,
    poll: extra.poll || null,
  };
}

export const initialPosts = [
  p(
    1,
    "u0",
    "Công nghệ",
    6 * MIN,
    "Dạ Diệp Các — đăng bài, ghim vị trí Google Maps và bình chọn trực tiếp.",
    ["u1", "u2", "u3", "u5", "u8"],
    {
      isPinned: true,
      mood: "excited",
      imageUrl: "https://picsum.photos/seed/dadiep-tech/900/480",
      hongbaoCount: 12,
      shares: 29,
      reactionsByUser: { u1: "fire", u2: "love", u3: "wow", u5: "fire", u8: "love" },
      location: {
        lng: 106.63452,
        lat: 10.77512,
        label: "12 Trịnh Đình Thảo, Tân Phú, TP.HCM",
      },
      poll: {
        question: "Bạn thích tính năng nào nhất?",
        options: [
          { id: "opt-1", text: "Logo & đổi 3 ngôn ngữ VI / 中文 / EN", votes: ["u1", "u2", "u5", "u8"] },
          { id: "opt-2", text: "Google Maps & ghim địa chỉ", votes: ["u3", "u4", "u7"] },
          { id: "opt-3", text: "Nút Thích thu gọn & gửi lì xì", votes: ["u6"] },
        ],
      },
      comments: [
        {
          id: "c-101",
          authorId: "u2",
          author: "Trần Quốc Bảo",
          text: "Giao diện gọn và bản đồ xịn hẳn luôn!",
          createdAt: now - 4 * MIN,
        },
        {
          id: "c-102",
          authorId: "u8",
          author: "Hoàng Mai Phương",
          text: "Mới gửi thử lì xì nha 🧧",
          createdAt: now - 2 * MIN,
        },
      ],
    }
  ),
  p(
    2,
    "u8",
    "Đời sống",
    18 * MIN,
    "Góc cà phê yên tĩnh có ổ điện, wifi mạnh để học nhóm cả chiều ☕",
    ["u1", "u2", "u6"],
    {
      isSponsored: true,
      mood: "coffee",
      imageUrl: "https://picsum.photos/seed/saigon-cafe/900/480",
      hongbaoCount: 5,
      shares: 14,
      reactionsByUser: { u1: "love", u2: "fire" },
    }
  ),
  p(
    3,
    "u1",
    "Học tập",
    36 * MIN,
    "Checklist deploy Vite + React lên GitHub Pages chỉ trong 3 bước ✅",
    ["u2", "u3", "u4"],
    {
      imageUrl: "https://picsum.photos/seed/coding-desk/900/480",
      hongbaoCount: 3,
      shares: 8,
      reactionsByUser: { u2: "like", u3: "fire", u4: "care" },
      location: {
        lng: 106.69802,
        lat: 10.77251,
        label: "Chợ Bến Thành • Quận 1",
      },
    }
  ),
  p(
    4,
    "u2",
    "Nhiếp ảnh",
    1 * HOUR,
    "Mẹo chụp ảnh đêm rõ nét: giữ chắc tay và bật phơi sáng 3 giây 📷",
    ["u0", "u5", "u8"],
    {
      imageUrl: "https://picsum.photos/seed/night-city-photo/900/480",
      shares: 11,
      hongbaoCount: 4,
      reactionsByUser: { u0: "wow", u5: "love", u8: "fire" },
    }
  ),
  p(
    5,
    "u5",
    "Ẩm thực",
    2 * HOUR,
    "Phát hiện quán ăn vặt ngon bổ rẻ ngay gần Quận 1, cực hợp đi sau giờ học 🍜",
    ["u1", "u4", "u6"],
    {
      imageUrl: "https://picsum.photos/seed/street-food-asia/900/480",
      shares: 9,
      hongbaoCount: 2,
      reactionsByUser: { u1: "like", u4: "care", u6: "haha" },
    }
  ),
  p(
    6,
    "u6",
    "JavaScript",
    3 * HOUR,
    "Khác nhau giữa == và === là gì vậy mọi người?",
    ["u0"],
    {
      imageUrl: "https://picsum.photos/seed/js-laptop/900/480",
      shares: 2,
      comments: [
        {
          id: "c-105",
          authorId: "u0",
          author: "Dạ Diệp (夜葉)",
          text: "=== so sánh cả kiểu dữ liệu lẫn giá trị nhé!",
          createdAt: now - 85 * MIN,
        },
      ],
    }
  ),
  p(
    7,
    "u3",
    "React",
    4 * HOUR,
    "Dùng useRef + cleanup trong useEffect để không bị rò rỉ bộ nhớ khi ẩn/hiện component.",
    ["u1", "u5"],
    {
      imageUrl: "https://picsum.photos/seed/react-workspace/900/480",
      shares: 5,
      hongbaoCount: 2,
      reactionsByUser: { u1: "like", u5: "wow" },
    }
  ),
  p(
    8,
    "u4",
    "UI/UX",
    5 * HOUR,
    "Ít chữ hơn, nhiều khoảng thở hơn — giao diện nhìn sạch ngay lập tức.",
    ["u0", "u2"],
    {
      imageUrl: "https://picsum.photos/seed/minimal-design/900/480",
      shares: 6,
      reactionsByUser: { u0: "love", u2: "fire" },
    }
  ),
];

export const initialStories = [
  {
    id: "st-dadiep",
    author: "Dạ Diệp (夜葉)",
    avatarBg: "#e11d48",
    badge: "🍃 Các Chủ",
    title: "Khai mở Dạ Diệp Các • 夜葉閣 phiên bản Quốc Triều!",
    gradient: "linear-gradient(160deg, #090d1a 0%, #134e4a 52%, #e11d48 100%)",
    time: "Vừa xong",
  },
  {
    id: "st-memory",
    author: "Kỷ niệm Các",
    avatarBg: "#d97706",
    badge: "⏳ Đông Chí",
    title: "Đêm Đông Chí đầu tiên dựng nền móng React 19 tại ITC",
    gradient: "linear-gradient(160deg, #78350f 0%, #d97706 52%, #fbbf24 100%)",
    time: "Tiết Đông Chí",
  },
  {
    id: "st-1",
    author: "Hoàng Mai Phương",
    avatarBg: "#db2777",
    badge: "Mới",
    title: "Cách viết bài chia sẻ dễ đọc hơn",
    gradient: "linear-gradient(160deg, #881337 0%, #e11d48 55%, #fb7185 100%)",
    time: "24 phút trước",
  },
  {
    id: "st-2",
    author: "Trần Quốc Bảo",
    avatarBg: "#7c3aed",
    badge: "UI/UX",
    title: "Chuyển cảnh mượt khi đổi tab và lọc bài",
    gradient: "linear-gradient(160deg, #1e1b4b 0%, #4338ca 55%, #38bdf8 100%)",
    time: "1 giờ trước",
  },
];

export const BUSINESS_OFFERS = [
  {
    id: "pro-course",
    tag: "严选爆款 • -66%",
    icon: "📜",
    vi: {
      title: "Bí Tịch React 19, Mapbox & Quốc Triều UI",
      desc: "Chế tác Web App chuẩn Tiểu Hồng Thư × Keynote do Dạ Diệp biên soạn.",
      price: "299.000đ",
      oldPrice: "890.000đ",
    },
    zh: {
      title: "夜葉秘籍：React 19 与新国潮全栈实战",
      desc: "打造小红书级高颜值社交与 Mapbox 地理交互应用。",
      price: "¥88",
      oldPrice: "¥268",
    },
    en: {
      title: "Da Diep Scroll: React 19, Mapbox & Guochao UI",
      desc: "Craft REDnote-grade social & geospatial web apps.",
      price: "$14.99",
      oldPrice: "$39.00",
    },
  },
  {
    id: "creator-vip",
    tag: "夜葉 VIP 印记",
    icon: "🧧",
    vi: {
      title: "Lệnh Bài Các Chủ VIP & Ấn Triện Đỏ",
      desc: "Ưu tiên lên Bảng Nhiệt Sưu [爆], mở AI Chấp Bút & nhận Hồng Bao.",
      price: "79.000đ/th",
      oldPrice: "159.000đ",
    },
    zh: {
      title: "夜葉阁主 VIP 令牌与朱砂印记",
      desc: "热搜冲榜加权、解锁 AI 妙笔文案与专属红包打赏。",
      price: "¥25/月",
      oldPrice: "¥58",
    },
    en: {
      title: "VIP Pavilion Token & Vermilion Seal",
      desc: "Priority Hot Search ranking, AI Brush & Red Packet perks.",
      price: "$3.99/mo",
      oldPrice: "$7.99",
    },
  },
  {
    id: "local-ads",
    tag: "同城地图热推",
    icon: "📍",
    vi: {
      title: "Ghim Thương Hiệu Lên Radar TP.HCM",
      desc: "Đưa Trà Thất / Cafe học nhóm tiếp cận 5.000+ sinh viên CNTT.",
      price: "149.000đ",
      oldPrice: "350.000đ",
    },
    zh: {
      title: "胡志明市同城地图星标推广",
      desc: "让你的咖啡馆与自习室精准触达 5,000+ 高校学子。",
      price: "¥45",
      oldPrice: "¥108",
    },
    en: {
      title: "Featured HCMC Radar Map Pin",
      desc: "Showcase your tea house or study hub to 5,000+ students.",
      price: "$6.99",
      oldPrice: "$15.00",
    },
  },
];

export const COMMUNITY_GROUPS = [
  { id: "g1", icon: "🍃", name: "Dạ Diệp Các • Tổng Đàn Sáng Tạo", members: "18.8K", topic: "Công nghệ" },
  { id: "g2", icon: "🎨", name: "Nhóm Thiết kế UI/UX", members: "11.2K", topic: "UI/UX" },
  { id: "g3", icon: "⚛️", name: "Cộng Đồng React 19 & Mapbox Thực Chiến", members: "14.5K", topic: "React" },
  { id: "g4", icon: "🍵", name: "Trà Thất Khởi Nghiệp Số & Freelance", members: "7.6K", topic: "Chia sẻ học tập" },
];

export const LIVE_PULSE_TEMPLATES = [
  { icon: "🧧", vi: "Mai Phương vừa thưởng Hồng Bao +88 Linh Diệp cho Dạ Diệp", zh: "梅芳向 夜葉 打赏了锦鲤红包 (+88 灵叶)", en: "Mai Phuong sent a Lucky Red Packet to Da Diep" },
  { icon: "🔥", vi: "#DạDiệpCác_KhaiTrương vừa đạt nhãn [爆] Top 1 Nhiệt Sưu", zh: "#夜葉閣新国潮上线 登顶热搜榜第一 [爆]", en: "#DaDiepCac reached #1 [BOOM] on Hot Search" },
  { icon: "📍", vi: "Hoài Nam vừa ghim tọa độ tại Cao đẳng CNTT TP.HCM (ITC)", zh: "怀南在 ITC 学院完成了地图打卡", en: "Hoai Nam pinned a check-in at ITC Campus" },
  { icon: "💬", vi: "Quốc Bảo vừa bắn Đạn Mạc: '夜葉閣 YYDS! Mượt 60fps'", zh: "国宝发射弹幕：‘夜葉閣 YYDS！60帧太丝滑’", en: "Quoc Bao fired Danmaku: 'YeYeGe YYDS! 60fps'" },
];

export const DEFAULT_DEVELOPER_INFO = {
  name: "Dạ Diệp (夜葉) • Founder & Web Architect",
  sealText: "夜葉之印",
  school: "Trường Cao đẳng Công nghệ Thông tin TP.HCM (ITC)",
  portfolioUrl: "https://github.com/heopongpeou-prog",
  githubUrl: "https://github.com/heopongpeou-prog",
  facebookUrl: "https://facebook.com",
  email: "dadiep.creator@itc.edu.vn",
};
