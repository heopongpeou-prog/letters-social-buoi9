import PostCard from "./PostCard";

function NewsFeed({
  posts,
  hasFilter,
  currentUser,
  savedIds = [],
  onReact,
  onSendHongBao,
  onVotePoll,
  onDelete,
  onAddComment,
  onShare,
  onToggleSave,
  onTogglePin,
  onBoostPost,
  onViewOnMap,
  lang,
  t,
}) {
  if (posts.length === 0) {
    return (
      <div className="empty-feed morph-reveal">
        <span className="empty-feed-icon">🏮</span>
        <p>{hasFilter ? t.emptyFiltered : t.emptyFeed}</p>
      </div>
    );
  }

  return (
    <section className="feed">
      {posts.map((post, idx) => (
        <PostCard
          key={post.id}
          index={idx}
          post={post}
          currentUser={currentUser}
          isSaved={savedIds.includes(post.id)}
          onReact={onReact}
          onSendHongBao={onSendHongBao}
          onVotePoll={onVotePoll}
          onDelete={onDelete}
          onAddComment={onAddComment}
          onShare={onShare}
          onToggleSave={onToggleSave}
          onTogglePin={onTogglePin}
          onBoostPost={onBoostPost}
          onViewOnMap={onViewOnMap}
          lang={lang}
          t={t}
        />
      ))}
    </section>
  );
}

export default NewsFeed;
