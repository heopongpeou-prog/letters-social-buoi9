// Bảng tin "Khám phá" — chủ đề ngẫu nhiên mỗi lần tải giống YouTube / Facebook / Douyin
const DISCOVER_URL = "https://dummyjson.com/posts";

const TAG_LABELS = {
  history: "Lịch sử",
  american: "Văn hóa",
  crime: "Trinh thám",
  french: "Du lịch",
  fiction: "Truyện",
  english: "Ngoại ngữ",
  magical: "Kỳ ảo",
  mystery: "Bí ẩn",
  love: "Tình yêu",
  classic: "Kinh điển",
  memory: "Kỷ niệm",
  nostalgia: "Hoài niệm",
  nature: "Thiên nhiên",
  science: "Khoa học",
  life: "Cuộc sống",
};

const CREATORS = [
  "Tiểu Mạn (小曼)",
  "Lâm Phong",
  "A Trạch Vlog",
  "Minh Khoa Review",
  "Hạ Vy Daily",
  "Bảo Ngọc Travel",
  "Khải Nguyên Tech",
  "Thanh Trúc Cooking",
];

// Kho chủ đề dự phòng khi mất mạng (vẫn xáo trộn ngẫu nhiên)
const LOCAL_POOL = [
  ["Du lịch", "Một ngày lang thang phố cổ Hội An lúc 5 giờ sáng — đèn lồng còn sáng, phố vắng và cực kỳ bình yên."],
  ["Ẩm thực", "Thử làm há cảo tôm kiểu Quảng Đông tại nhà: bí quyết là vỏ bột trộn tinh bột mì và nước sôi."],
  ["Âm nhạc", "Playlist lofi Trung Quốc để code xuyên đêm: nhẹ, có tiếng mưa và đàn cổ tranh."],
  ["Game", "Top 5 tựa game indie đồ họa đẹp như tranh thủy mặc đáng chơi cuối tuần này."],
  ["Phim ảnh", "Review nhanh: phim cổ trang mới có bối cảnh quay tuyệt đẹp nhưng kịch bản hơi chậm ở giữa."],
  ["Thể thao", "Chạy bộ 5km mỗi sáng trong 30 ngày: ngủ ngon hơn và tập trung học tốt hơn hẳn."],
  ["Khoa học", "Vì sao bầu trời đêm ở thành phố gần như không thấy sao? Câu trả lời là ô nhiễm ánh sáng."],
  ["Công nghệ", "Mẹo nhỏ: dùng phím tắt Ctrl + K để mở nhanh mọi thứ trên các web app hiện đại."],
  ["Cuộc sống", "Sắp xếp góc học tập tối giản: 1 đèn vàng, 1 cây xanh nhỏ và không để điện thoại trên bàn."],
  ["Nhiếp ảnh", "Chụp ảnh đêm bằng điện thoại: tựa máy vào vật cố định và bật chế độ đêm 3 giây."],
];

function pick(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function capitalize(s) {
  return s ? s[0].toUpperCase() + s.slice(1) : "Khám phá";
}

function makeLikes(id, count) {
  return Array.from({ length: Math.min(count, 60) }, (_, i) => `fan-${id}-${i}`);
}

function makePinnedAddressPost(stamp) {
  return {
    id: `dj-itc-${stamp}`,
    authorId: "creator-itc",
    author: "Minh Khoa",
    topic: "Học tập",
    createdAt: stamp - 4 * 60 * 1000,
    content: "Học nhóm sáng nay tại 12 Trịnh Đình Thảo ☕",
    imageUrl: "https://picsum.photos/seed/itc-study-meetup/900/480",
    likedBy: makeLikes("itc", 18),
    reactionsByUser: {},
    hongbaoCount: 0,
    comments: [],
    shares: 5,
    location: {
      lat: 10.77512,
      lng: 106.63452,
      label: "12 Trịnh Đình Thảo, Tân Phú, TP.HCM",
    },
    source: "discover",
  };
}

export function getLocalDiscoverPosts(count = 6) {
  const shuffled = [...LOCAL_POOL].sort(() => Math.random() - 0.5).slice(0, Math.max(1, count - 1));
  const stamp = Date.now();
  const rest = shuffled.map(([topic, content], i) => ({
    id: `dj-local-${stamp}-${i}`,
    authorId: `creator-${i}`,
    author: pick(CREATORS),
    topic,
    createdAt: stamp - (i + 1) * (7 + Math.floor(Math.random() * 40)) * 60 * 1000,
    content,
    imageUrl: `https://picsum.photos/seed/discover-${stamp % 97}-${i}/900/480`,
    likedBy: makeLikes(`l${stamp}${i}`, 3 + Math.floor(Math.random() * 30)),
    reactionsByUser: {},
    hongbaoCount: 0,
    comments: [],
    shares: Math.floor(Math.random() * 20),
    source: "discover",
  }));
  return [makePinnedAddressPost(stamp), ...rest];
}

export async function getDiscoverPosts(signal, count = 6) {
  try {
    const skip = Math.floor(Math.random() * 240);
    const res = await fetch(
      `${DISCOVER_URL}?limit=${count}&skip=${skip}&select=title,body,tags,reactions,views`,
      { signal }
    );
    if (!res.ok) throw new Error("discover failed");
    const data = await res.json();
    const now = Date.now();
    const items = (data.posts || []).map((p, i) => {
      const tag = p.tags?.[0] || "";
      const likes = typeof p.reactions === "object" ? p.reactions.likes : p.reactions;
      return {
        id: `dj-${p.id}`,
        authorId: `creator-${p.id}`,
        author: pick(CREATORS),
        topic: TAG_LABELS[tag] || capitalize(tag),
        createdAt: now - (i + 1) * (5 + Math.floor(Math.random() * 50)) * 60 * 1000,
        content: `${p.title} — ${p.body.slice(0, 95)}${p.body.length > 95 ? "..." : ""}`,
        imageUrl: `https://picsum.photos/seed/post-${p.id}/900/480`,
        likedBy: makeLikes(p.id, likes || 0),
        reactionsByUser: {},
        hongbaoCount: 0,
        comments: [],
        shares: Math.floor((p.views || 0) / 300),
        source: "discover",
      };
    });
    return items.length ? [makePinnedAddressPost(now), ...items.slice(0, Math.max(1, count - 1))] : getLocalDiscoverPosts(count);
  } catch (err) {
    if (err.name === "AbortError") throw err;
    return getLocalDiscoverPosts(count);
  }
}
