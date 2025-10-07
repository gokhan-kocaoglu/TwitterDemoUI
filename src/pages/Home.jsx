import { useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { authService } from "../api/services/auth";
import { notifySuccessAndWait } from "../utils/toast";

export default function Home() {
  const navigate = useNavigate();

  const handleLogout = useCallback(async () => {
    // İstersen confirmation:
    // if (!window.confirm("Çıkış yapmak istiyor musun?")) return;

    await authService.logout(); // backend /logout yoksa da token temizlenir
    await notifySuccessAndWait("Çıkış yapıldı. Görüşürüz!", 1500);
    navigate("/login", { replace: true });
  }, [navigate]);

  return (
    <div style={{ padding: 24 }}>
      <header
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <h1>Home</h1>
        <a
          onClick={handleLogout}
          style={{
            cursor: "pointer",
            color: "#ef4444",
            textDecoration: "underline",
          }}
        >
          Çıkış Yap
        </a>
      </header>

      <main style={{ marginTop: 16 }}>
        <p>Hoş geldin! (korumalı alan)</p>
      </main>
    </div>
  );
}
