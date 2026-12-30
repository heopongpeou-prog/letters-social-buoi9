const MIN = 60 * 1000;
const HOUR = 60 * MIN;
const now = Date.now();

export const users = [
  { id: "u0", name: "Dạ Diệp (夜葉)", username: "dadiep", password: "123456", role: "Các Chủ Sáng Lập • Founder", online: true, xp: 2680 },
  { id: "u1", name: "Nguyễn Minh Anh", username: "minhanh", password: "123456", role: "Product Lead • ITC", online: true, xp: 1480 },
  { id: "u2", name: "Trần Quốc Bảo", username: "quocbao", password: "123456", role: "Guochao UI Architect", online: true, xp: 1360 },
  { id: "u3", name: "Lê Hoài Nam", username: "hoainam", password: "123456", role: "Geospatial Engineer", online: true, xp: 1210 },
  { id: "u4", name: "Phạm Thu Hà", username: "thuha", password: "123456", role: "React Specialist", online: false, xp: 990 },
  { id: "u5", name: "Võ Gia Huy", username: "giahuy", password: "123456", role: "Fullstack Creator", online: true, xp: 1150 },
  { id: "u6", name: "Đặng Khánh Linh", username: "khanhlinh", password: "123456", role: "JS Enthusiast", online: true, xp: 910 },
  { id: "u7", name: "Bùi Tuấn Kiệt", username: "tuankiet", password: "123456", role: "Tea Room Host", online: false, xp: 950 },
  { id: "u8", name: "Hoàng Mai Phương", username: "maiphuong", password: "123456", role: "Growth & REDnote Ops", online: true, xp: 1450 },
];

export const STATUS_BUBBLES = [
  { id: "s1", icon: "🍃", vi: "Đêm tĩnh nghe lá rơi • Code 60fps", zh: "夜葉听风 • 丝滑编码中", en: "Night Leaf coding at 60fps" },
  { id: "s2", icon: "🗺️", vi: "Đang trấn giữ Radar Mapbox 4.1", zh: "巡航胡志明市雷达地图", en: "Navigating Mapbox 4.1 Radar" },
  { id: "s3", icon: "🍵", vi: "Thưởng trà đàm đạo React 19", zh: "深夜茶室论道 React 19", en: "Sipping tea & talking React 19" },
  { id: "s4", icon: "🧧", vi: "Phát Hồng Bao khai trương Các!", zh: "夜葉閣开张派发锦鲤红包", en: "Sharing Lucky Red Packets!" },
];

// Bảng Nhiệt Sưu chuẩn Weibo (微博热搜榜: 爆 / 热 / 新 / 荐)
export const WEIBO_HOT_SEARCH = [
  { id: "hs1", rank: 1, tag: "#DạDiệpCác_KhaiTrương", zhTag: "#夜葉閣新国潮上线", topic: "Công nghệ", heat: "998.6万", badge: "爆", badgeType: "boom" },
  { id: "hs2", rank: 2, tag: "#MapboxMiniFooter_Buổi9", zhTag: "#页脚迷你矩形地图设计", topic: "Công nghệ", heat: "764.2万", badge: "热", badgeType: "hot" },
  { id: "hs3", rank: 3, tag: "#MưaĐạnMạc_Keynote60fps", zhTag: "#B站弹幕与丝滑转场", topic: "UI/UX", heat: "581.9万", badge: "新", badgeType: "new" },
  { id: "hs4", rank: 4, tag: "#NútThíchTo_ĐãThíchNhỏ", zhTag: "#小红书高转化微交互", topic: "UI/UX", heat: "439.0万", badge: "荐", badgeType: "rec" },
  { id: "hs5", rank: 5, tag: "#React19_UseRefCleanup", zhTag: "#React19生命周期最佳实践", topic: "React", heat: "312.5万", badge: "热", badgeType: "hot" },
];

// Mưa bình luận bay Bilibili (弹幕 Danmaku)
export const INITIAL_DANMAKU = [
  "🍃 Dạ Diệp Các (夜葉閣) đỉnh nóc kịch trần! YYDS 🔥",
  "🧧 Giao diện Quốc Triều pha Tiểu Hồng Thư × Bilibili mượt xỉu ✨",
  "🗺️ Bản đồ chữ nhật nhỏ dưới Footer đúng chuẩn lời thầy dặn luôn!",
  "👍 Nút Thích TO bấm phát thu nhỏ xíu lại nhìn cuốn thật sự 😍",
  "🇨🇳 切换中文模式瞬间有小红书和B站内味了！绝绝子！",
  "⌘K Bấm Ctrl+K bay thẳng tới Chợ Bến Thành & ITC trong 1 nốt nhạc 🚀",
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
  { id: "rb-2", userId: "u8", name: "Mai Phương", status: "Đẩy nhiệt Tiểu Hồng Thư", lng: 106.72183, lat: 10.79515, color: "#db2777" },
  { id: "rb-3", userId: "u3", name: "Hoài Nam", status: "Thực hành Mapbox ITC", lng: 106.63452, lat: 10.77512, color: "#059669" },
];

export const LIVE_AUDIO_ROOMS = [
  {
    id: "room-1",
    titleVi: "Trà Thất Đàm Đạo: Mapbox GL JS & useRef Cleanup",
    titleZh: "夜葉茶室：Mapbox 生命周期与内存清理实战",
    titleEn: "NightLeaf Tea Room: Mapbox GL JS & useRef Lab",
    host: "Dạ Diệp (夜葉)",
    listeners: 26,
    avatars: ["夜", "MA", "QB", "+23"],
    liveTag: "夜葉 LIVE",
  },
  {
    id: "room-2",
    titleVi: "Thẩm Mỹ Quốc Triều: Thiết kế Web mượt hơn Tiểu Hồng Thư",
    titleZh: "新国潮 UI 美学：打造丝滑小红书级交互",
    titleEn: "Guochao UI: Crafting REDnote & Keynote Motion",
    host: "Trần Quốc Bảo",
    listeners: 34,
    avatars: ["QB", "MP", "GH", "+31"],
    liveTag: "国潮 UI",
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
    "【Thẩm Mỹ Tiểu Hồng Thư × Weibo 🎨】Nút Thích khi chưa bấm phải TO RÕ để dẫn dắt thị giác; vừa thả cảm xúc xong lập tức thu gọn thành ấn ký nhỏ xinh, kết hợp Bảng Nhiệt Sưu [爆][热] tạo sức hút cực mạnh! #GuochaoUX #DạDiệp",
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
    label: "🍃 Họa Quyển: Dạ Diệp Các • 夜葉閣",
    gradient: "linear-gradient(135deg, #090d1a 0%, #134e4a 52%, #be123c 100%)",
    badge: "夜葉之印 • GUOCHAO EDITION",
    title: "Dạ Diệp Các (夜葉閣) — Đêm Tĩnh Lá Ngân",
    subtitle: "Bản sắc Quốc Triều • Mưa Đạn Mạc • Nhiệt Sưu & Bản đồ Radar 4.1",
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
    "【Khai Trương Dạ Diệp Các • 夜葉閣 4.1 🍃】Chào mừng các đạo hữu ghé thăm không gian mạng xã hội mang dấu ấn riêng của Dạ Diệp! Bản 4.1 kết hợp tinh hoa Tiểu Hồng Thư (小红书), Bảng Nhiệt Sưu Weibo [爆], Mưa Đạn Mạc Bilibili (弹幕), hỗ trợ Tam Ngữ VI/中文/EN và tích hợp Bản đồ Mapbox GL JS kèm Mini-Map hình chữ nhật dưới Footer. Mọi người thử bắn một câu Đạn Mạc và bình chọn bên dưới nhé!",
    ["u1", "u2", "u3", "u5", "u8"],
    {
      isPinned: true,
      mood: "excited",
      visualCardId: "dadiep-card",
      hongbaoCount: 12,
      shares: 29,
      reactionsByUser: { u1: "fire", u2: "love", u3: "wow", u5: "fire", u8: "love" },
      location: {
        lng: 106.63452,
        lat: 10.77512,
        label: "Cao đẳng CNTT TP.HCM (ITC) • Tổng Đàn Dạ Diệp",
      },
      poll: {
        question: "Chất riêng nào của Dạ Diệp Các (夜葉閣) làm bạn mê nhất?",
        options: [
          { id: "opt-1", text: "🍃 Thương hiệu & Logo Ấn Triện Dạ Diệp (夜葉閣) + Tam Ngữ VI/中文/EN", votes: ["u1", "u2", "u5", "u8"] },
          { id: "opt-2", text: "💬 Mưa Đạn Mạc Bilibili (弹幕) + Bảng Nhiệt Sưu Weibo [爆][热]", votes: ["u3", "u4", "u7"] },
          { id: "opt-3", text: "🗺️ Bản đồ Radar Mapbox + Mini-Map hình chữ nhật gọn dưới Footer", votes: ["u6"] },
          { id: "opt-4", text: "🧧 Đả thưởng Hồng Bao + Nút Thích TO -> Đã thích NHỎ 60fps", votes: [] },
        ],
      },
      comments: [
        {
          id: "c-101",
          authorId: "u2",
          author: "Trần Quốc Bảo",
          text: "Logo Trăng & Lá Đêm kèm con dấu đỏ [夜] chất lừ luôn Dạ Diệp ơi! Đổi qua tiếng Trung nhìn y hệt Tiểu Hồng Thư bản VIP 🔥",
          createdAt: now - 4 * MIN,
        },
        {
          id: "c-102",
          authorId: "u8",
          author: "Hoàng Mai Phương",
          text: "Vừa gửi mở hàng 1 phong Hồng Bao 🧧 và bắn Đạn Mạc lên trời rồi nha!",
          createdAt: now - 2 * MIN,
        },
      ],
    }
  ),
  p(
    2,
    "u8",
    "UI/UX",
    24 * MIN,
    "【Phân tích UI Super-App Trung Quốc 🧧】Vì sao Tiểu Hồng Thư và Weibo giữ chân người dùng cực lâu? Nhờ hệ thống phân cấp thị giác rõ ràng: Nút tương tác chính (như nút Tâm đắc) làm thật TO để kích thích click đầu tiên, sau khi tương tác lập tức thu nhỏ thành ấn ký gọn gàng, đi kèm nhãn Nhiệt Sưu [爆][热] và Đả thưởng Hồng Bao trực tiếp!",
    ["u1", "u2"],
    {
      isSponsored: true,
      mood: "business",
      visualCardId: "startup-card",
      hongbaoCount: 5,
      shares: 14,
      reactionsByUser: { u1: "love", u2: "fire" },
    }
  ),
  p(
    3,
    "u1",
    "Công nghệ",
    48 * MIN,
    "Mình vừa kiểm tra toàn bộ tiêu chí thực hành Buổi 9 trên Dạ Diệp Các: Mapbox GL JS quản lý bằng useRef + useEffect cleanup map.remove(), Geocoder tìm địa điểm, gắn tọa độ vào bài mới, và có sẵn Bản đồ Mini hình chữ nhật ngay dưới Footer đúng yêu cầu của thầy!",
    ["u2", "u3", "u4"],
    {
      visualCardId: "mapbox-card",
      hongbaoCount: 3,
      shares: 8,
      reactionsByUser: { u2: "like", u3: "fire", u4: "care" },
      location: {
        lng: 106.69802,
        lat: 10.77251,
        label: "Chợ Bến Thành • Quận 1, TP.HCM",
      },
    }
  ),
  p(
    4,
    "u6",
    "JavaScript",
    2 * HOUR,
    "Các tiền bối cho mình hỏi sự khác biệt cốt lõi giữa == và === khi kiểm tra dữ liệu biểu mẫu trong React với ạ!",
    [],
    {
      shares: 2,
      comments: [
        {
          id: "c-105",
          authorId: "u0",
          author: "Dạ Diệp (夜葉)",
          text: "=== so sánh nghiêm ngặt cả kiểu dữ liệu lẫn giá trị nên tránh được lỗi ép kiểu ngầm định của JavaScript nhé!",
          createdAt: now - 85 * MIN,
        },
      ],
    }
  ),
  p(
    5,
    "u3",
    "React",
    4 * HOUR,
    "Khi kết hợp REST API fetch() với AbortController và lưu bài viết bản địa qua localStorage, dữ liệu vừa đồng bộ mượt với server vừa không bao giờ mất dấu ấn cá nhân.",
    ["u1", "u5"],
    { shares: 5, hongbaoCount: 2, reactionsByUser: { u1: "like", u5: "wow" } }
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
    badge: "小红书 RED",
    title: "Bí quyết lên Top 1 Bảng Nhiệt Sưu [爆] 998万",
    gradient: "linear-gradient(160deg, #881337 0%, #e11d48 55%, #fb7185 100%)",
    time: "24 phút trước",
  },
  {
    id: "st-2",
    author: "Trần Quốc Bảo",
    avatarBg: "#7c3aed",
    badge: "弹幕 Bilibili",
    title: "Mưa bình luận Đạn Mạc bay mượt 60fps không lag",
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
  { id: "g2", icon: "📕", name: "Hội Nghiên Cứu UI Tiểu Hồng Thư & Bilibili", members: "11.2K", topic: "UI/UX" },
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
