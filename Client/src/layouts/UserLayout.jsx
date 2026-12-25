import { createElement, useRef, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { BookOpen, FolderClosed, LayoutGrid, LogOut, Menu, Palette, PanelLeft, PanelsTopLeft, Plus, Settings, UserRound, X } from "lucide-react";
import { useAuth } from "../context/useAuth";
import Brand from "../components/Brand";
import NotificationBell from "../components/NotificationBell";
import ThemeSwitch from "../components/ThemeSwitch";
import SiteFooter from "../components/SiteFooter";
import "./navigation.css";

const main = [
  ["/dashboard", "Dashboard", LayoutGrid],
  ["/projects", "Projects", FolderClosed],
  ["/builder", "Builder", PanelsTopLeft],
  ["/theme", "Theme editor", Palette],
];
const secondary = [
  ["/docs", "Documentation", BookOpen],
  ["/settings", "Settings", Settings],
];

function Navigation({ close }) {
  const { user, logout } = useAuth();
  const name = user?.username || user?.email?.split("@")[0] || "Account";
  const links = items => items.map(([to, label, Icon]) => (
    <NavLink key={to} to={to} onClick={close} className="app-nav" title={label} aria-label={label}>
      {createElement(Icon, { size:17 })}<span>{label}</span>
    </NavLink>
  ));
  return <>
    <div className="nav-brand">
      <Brand/>
      {close && <button onClick={close} className="ui-btn ui-btn-ghost ui-icon-btn" aria-label="Close menu"><X size={18}/></button>}
    </div>
    <nav aria-label="Workspace">
      <Link to="/builder" onClick={close} className="app-nav start-design" aria-label="New design" title="New design"><Plus size={18}/><span>New design</span></Link>
      {links(main)}
      <div className="nav-secondary">{links(secondary)}</div>
    </nav>
    <div className="nav-account">
      <NavLink to="/profile" onClick={close} aria-label="Profile" title="Profile">
        <span className="ui-avatar">{name[0]?.toUpperCase() || <UserRound size={16}/>}</span>
        <span className="account-name">{name}<small>{user?.email}</small></span>
      </NavLink>
      <button className="ui-btn ui-icon-btn ui-btn-ghost" aria-label="Log out" title="Log out" onClick={logout}><LogOut size={16}/></button>
    </div>
  </>;
}

export default function UserLayout({ children }) {
  const { pathname } = useLocation();
  const drawer = useRef(null);
  const [collapsed, setCollapsed] = useState(() => localStorage.getItem("dropui-sidebar") === "collapsed");
  const title = [...main, ...secondary].find(([path]) => path === pathname)?.[1] || "Profile";
  function toggle() {
    localStorage.setItem("dropui-sidebar", collapsed ? "expanded" : "collapsed");
    setCollapsed(!collapsed);
  }
  const close = () => drawer.current.close();
  return (
    <div className="ui-shell flex">
      <aside className={`app-sidebar ${collapsed ? "collapsed" : ""}`}><Navigation/></aside>
      <dialog ref={drawer} className="nav-dialog" aria-label="Navigation" onClick={e => { if (e.target === drawer.current) close(); }}>
        <div className="app-sidebar"><Navigation close={close}/></div>
      </dialog>
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="workspace-bar">
          <button onClick={() => drawer.current.showModal()} className="ui-btn ui-btn-ghost ui-icon-btn lg:hidden" aria-label="Open menu"><Menu size={18}/></button>
          <button onClick={toggle} className="ui-btn ui-btn-ghost ui-icon-btn hidden lg:inline-flex" aria-expanded={!collapsed}
            title={collapsed ? "Expand sidebar" : "Collapse sidebar"}><PanelLeft size={17}/></button>
          <span className="bar-title">{title}</span>
          <div className="ml-auto flex items-center gap-2"><ThemeSwitch/><NotificationBell/></div>
        </header>
        <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col px-4 py-6 sm:px-7 lg:px-9">
          <div className="flex-1 min-w-0">{children}</div>
          <SiteFooter compact/>
        </main>
      </div>
    </div>
  );
}
