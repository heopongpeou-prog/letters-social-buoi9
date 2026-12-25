import PostCard from "./PostCard";

function NewsFeed({ posts, hasFilter, currentUser, onLike, onDelete }) {
  if (posts.length === 0) {
    return (
      <p className="empty-feed">
        {hasFilter
          ? "Không có bài viết nào khớp bộ lọc hiện tại."
          : "Chưa có bài viết nào. Hãy đăng bài đầu tiên!"}
      </p>
    );
  }

  return (
    <section className="feed">
      {posts.map((post) => (
        <PostCard
          key={post.id}
          post={post}
          currentUser={currentUser}
          onLike={onLike}
          onDelete={onDelete}
        />
      ))}
    </section>
  );
}

export default NewsFeed;