import { NavLink, Outlet } from "react-router-dom";
import { observeConfigured } from "../observe";

const navigation = [
  { to: "/", label: "Overview", icon: "▦", end: true },
  { to: "/products", label: "Products explorer", icon: "◇" },
  { to: "/playground", label: "Demo scenarios", icon: "⚡" },
  { to: "/architecture", label: "Architecture", icon: "⌘" },
];

export function AppLayout() {
  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand-lockup">
          <div className="brand-mark">N</div>
          <div>
            <div className="brand-name">Observe Lab</div>
            <div className="brand-subtitle">NestJS playground</div>
          </div>
        </div>

        <div className="sidebar-label">WORKSPACE</div>
        <nav className="main-nav" aria-label="Main navigation">
          {navigation.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) => `nav-link${isActive ? " active" : ""}`}
            >
              <span className="nav-icon">{item.icon}</span>
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="sidebar-status">
            <span className={`status-dot ${observeConfigured ? "online" : "muted"}`} />
            <div>
              <strong>{observeConfigured ? "Observe configured" : "Observe optional"}</strong>
              <span>{observeConfigured ? "Browser SDK enabled" : "Add a public key to connect"}</span>
            </div>
          </div>
          <a href="https://www.observe.nestjs.com/documentation/frontend" target="_blank" rel="noreferrer" className="sidebar-doc-link">
            Documentation <span>↗</span>
          </a>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <div className="breadcrumb"><span>Playground</span><span className="breadcrumb-separator">/</span><strong>Observability</strong></div>
          <div className="topbar-right">
            <span className="env-pill"><span className="status-dot online" /> LOCAL DEMO</span>
          </div>
        </header>

        <div className="page-content"><Outlet /></div>
        <footer className="app-footer">
          <span>Built for learning · No database · Data from DummyJSON</span>
          <span>NestJS Observe + OpenTelemetry</span>
        </footer>
      </main>
    </div>
  );
}
