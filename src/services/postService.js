const API_URL = "https://jsonplaceholder.typicode.com/posts";
const BASE_API_TIME = Date.now();

const API_AUTHORS = [
  "Nguyễn Hoàng Phúc",
  "Trần Thanh Thảo",
  "Lê Đức Mạnh",
  "Phạm Ngọc Hân",
  "Vũ Quang Vinh",
];

const API_CONTENT_VI = {
  1: "Hôm nay mình vừa kết nối thành công React với REST API bằng fetch() và async/await. Khi gọi API nên luôn kiểm tra response.ok trước khi gọi response.json() để bắt kịp lỗi 404 hay 500 từ server.",
  2: "Dùng AbortController trong phần cleanup của useEffect giúp hủy request cũ khi component bị gỡ bỏ, tránh cập nhật state ngoài ý muốn trong React StrictMode.",
  3: "Khi gửi bài viết mới bằng phương thức POST, nhớ khai báo header Content-Type là application/json và chuyển đối tượng sang chuỗi bằng JSON.stringify().",
  4: "Tách riêng tầng gọi API vào src/services/postService.js giúp App.jsx gọn gàng hơn hẳn, đồng thời ánh xạ dữ liệu về đúng cấu trúc để không phải sửa PostCard.",
  5: "Hiển thị đầy đủ 3 trạng thái Loading, Success và Error kết hợp với thuộc tính role='alert' giúp người dùng dễ theo dõi ngay cả khi mạng chập chờn hoặc server lỗi.",
};

const API_OFFSETS_MIN = [5, 12, 25, 45, 70];

export async function getPosts(signal) {
  const response = await fetch(API_URL + "?_limit=5", { signal });
  if (!response.ok) {
    throw new Error("Không tải được bài viết");
  }

  const data = await response.json();

  // Ánh xạ dữ liệu JSONPlaceholder sang tên người dùng & nội dung tiếng Việt phù hợp với PostCard.
  return data.map((item, index) => ({
    id: `api-${item.id}`,
    authorId: `api-user-${item.id}`,
    author: API_AUTHORS[index % API_AUTHORS.length],
    topic: "Công nghệ",
    createdAt: BASE_API_TIME - (API_OFFSETS_MIN[index] ?? (index + 1) * 15) * 60 * 1000,
    content: API_CONTENT_VI[item.id] ?? item.body.replace(/\n+/g, " ").trim(),
    likedBy: [],
    comments: [],
    source: "api",
  }));
}

export async function sendPost(post) {
  const response = await fetch(API_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      title: post.topic,
      body: post.content,
      userId: 1,
    }),
  });

  if (!response.ok) {
    throw new Error("Gửi bài viết thất bại");
  }

  return response.json();
}
