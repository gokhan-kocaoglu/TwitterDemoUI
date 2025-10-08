import { useState } from "react";
import { useNavigate, Link, useLocation } from "react-router-dom";
import { authService } from "../api/services/auth";
import { notifySuccessAndWait } from "../utils/toast";

export default function Sidebar({ currentUser, onLoggedOut }) {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  const logout = async () => {
    await authService.logout();
    await notifySuccessAndWait("Çıkış yapıldı. Görüşürüz!", 1500);
    if (onLoggedOut) onLoggedOut();
    else navigate("/login", { replace: true });
  };

  return (
    <div className="x-left-inner">
      <div className="x-logo">𝕏</div>

      <nav className="x-nav">
        <Link
          className={`x-nav-item ${pathname === "/" ? "active" : ""}`}
          to="/"
        >
          <i className="fa fa-home" /> <span>Home</span>
        </Link>
        <Link
          className={`x-nav-item ${
            pathname.startsWith("/profile") ? "active" : ""
          }`}
          to="/profile"
        >
          <i className="fa fa-user" /> <span>Profil</span>
        </Link>
      </nav>

      <div className="x-userbar">
        <div className="x-user-info">
          <div className="x-user-name">
            {console.log(currentUser)}
            {"@" + currentUser?.id || "Kullanıcı"}
          </div>
          <div className="x-user-email">{currentUser?.email || ""}</div>
        </div>

        <div className="x-user-menu">
          <button
            className="x-ellipsis"
            onClick={() => setMenuOpen((v) => !v)}
            aria-label="kullanıcı menü"
          >
            …
          </button>
          {menuOpen && (
            <div className="x-pop">
              <button className="x-pop-item" onClick={logout}>
                <i className="fa fa-sign-out" /> Çıkış Yap
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
