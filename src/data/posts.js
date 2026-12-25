const MIN = 60 * 1000;
const HOUR = 60 * MIN;
const now = Date.now();

export const users = [
  { id: "u1", name: "Nguyễn Minh Anh", username: "minhanh", password: "123456" },
  { id: "u2", name: "Trần Quốc Bảo", username: "quocbao", password: "123456" },
  { id: "u3", name: "Lê Hoài Nam", username: "hoainam", password: "123456" },
  { id: "u4", name: "Phạm Thu Hà", username: "thuha", password: "123456" },
  { id: "u5", name: "Võ Gia Huy", username: "giahuy", password: "123456" },
  { id: "u6", name: "Đặng Khánh Linh", username: "khanhlinh", password: "123456" },
  { id: "u7", name: "Bùi Tuấn Kiệt", username: "tuankiet", password: "123456" },
  { id: "u8", name: "Hoàng Mai Phương", username: "maiphuong", password: "123456" },
];

function p(id, authorId, topic, ago, content, likedBy) {
  const author = users.find((u) => u.id === authorId).name;
  return { id, authorId, author, topic, createdAt: now - ago, content, likedBy };
}

export const initialPosts = [
  p(1, "u1", "React", 18 * MIN, "Mới thêm lọc theo chủ đề, phân trang và tìm kiếm cho bảng tin của lớp, mọi người dùng thử nhé!", ["u2", "u3", "u4"]),
  p(2, "u6", "JavaScript", 35 * MIN, "Ai biết khác nhau giữa == và === giải thích giúp mình với, mình hay bị nhầm khi so sánh chuỗi với số.", ["u1"]),
  p(3, "u2", "UI/UX", 55 * MIN, "Mọi người nên chọn một màu chủ đạo rồi dùng độ đậm nhạt để phân cấp thông tin, nhìn web sẽ chuyên nghiệp hơn hẳn so với việc dùng quá nhiều màu khác nhau trên cùng một trang.", ["u1", "u4", "u8"]),
  p(4, "u3", "React", 2 * HOUR, "useState không cập nhật ngay lập tức đâu nhé, giá trị mới chỉ có ở lần render kế tiếp. Mình mất cả buổi tối mới nhận ra điều này khi console.log ra giá trị cũ.", ["u1", "u2", "u4", "u5"]),
  p(5, "u5", "JavaScript", 4 * HOUR, "Async/await nhìn như code chạy tuần tự nhưng thực chất vẫn không chặn luồng chính, rất đáng học sớm khi làm việc với fetch() và REST API.", ["u2", "u3"]),
  p(6, "u7", "Chia sẻ học tập", 6 * HOUR, "Cuối tuần này có ai đi cafe học nhóm môn Ứng dụng Web không? Mình biết một quán yên tĩnh, có ổ điện và wifi mạnh.", ["u1", "u4", "u6"]),
  p(7, "u4", "React", 9 * HOUR, "Key trong danh sách phải ổn định và duy nhất, đừng dùng index nếu danh sách có thể thêm hoặc xóa phần tử.", ["u2", "u3", "u7"]),
];
