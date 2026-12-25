function Header({ totalPosts, totalLikes, currentUser, onLogout }) {
  return (
    <header className="header">
      <div className="header-inner">
        <div className="brand">
          <span className="brand-logo">✉️</span>
          <div>
            <h1>Letters Social Mini</h1>
            <p>Bảng tin lớp Ứng dụng Web</p>
          </div>
        </div>
        <div className="header-right">
          <div className="header-stats">
            <div className="stat">
              <strong>{totalPosts}</strong>
              <span>Bài viết</span>
            </div>
            <div className="stat">
              <strong>{totalLikes}</strong>
              <span>Lượt thích</span>
            </div>
          </div>
          <div className="user-box">
            <span>Xin chào,</span>
            <strong>{currentUser.name}</strong>
            <button type="button" className="btn-logout" onClick={onLogout}>Đăng xuất</button>
          </div>
        </div>
      </div>
    </header>
  );
}

export default Header;