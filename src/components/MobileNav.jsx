function MobileNav({ activeTab, onSelectTab, onOpenMenu, t }) {
  const items = [
    { id: "feed", icon: "🏠", label: t.navFeed },
    { id: "map", icon: "🗺️", label: t.navMap },
    { id: "rooms", icon: "🎙️", label: t.navRooms },
    { id: "market", icon: "🛍️", label: t.navMarket },
  ];
  return (
    <nav className="mobile-bottom-nav" aria-label="Mobile navigation">
      {items.map((it) => (
        <button
          key={it.id}
          type="button"
          className={activeTab === it.id ? "mnav-btn active" : "mnav-btn"}
          onClick={() => onSelectTab(it.id)}
        >
          <span className="mnav-icon">{it.icon}</span>
          <span className="mnav-label">{it.label}</span>
        </button>
      ))}
      <button type="button" className="mnav-btn" onClick={onOpenMenu}>
        <span className="mnav-icon">☰</span>
        <span className="mnav-label">{t.menuLabel}</span>
      </button>
    </nav>
  );
}

export default MobileNav;
