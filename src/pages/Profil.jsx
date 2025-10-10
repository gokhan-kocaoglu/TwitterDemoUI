import { useCallback, useEffect, useMemo, useState } from "react";
import { authService } from "../api/services/auth";
import { tweetService } from "../api/services/tweet";
import { likeService } from "../api/services/like";
import { retweetService } from "../api/services/retweet";
import { getCurrentUserId } from "../api/userIdentity";
import { notifyError } from "../utils/toast";
import TweetCard from "../components/TweetCard";
import Sidebar from "../components/Sidebar";

export default function Profile() {
  const session = authService.getSession();
  const currentUser = useMemo(() => session?.user || null, [session]);
  const uid = getCurrentUserId();

  const [active, setActive] = useState("posts"); // "posts" | "likes" | "retweets"
  const [loading, setLoading] = useState(false);
  const [tweets, setTweets] = useState([]);

  const [likedIds, setLikedIds] = useState(new Set());
  const [retweetedIds, setRetweetedIds] = useState(new Set());
  const [retweetIdByTweetId, setRetweetIdByTweetId] = useState(new Map());

  const loadPosts = useCallback(async () => {
    const list = await tweetService.findByUserId(uid);
    setTweets(Array.isArray(list) ? list : []);
    setLikedIds(new Set());
    setRetweetedIds(new Set());
    setRetweetIdByTweetId(new Map());
  }, [uid]);

  const loadLikes = useCallback(async () => {
    const liked = await likeService.getByUser(uid); // tweet objeleri
    const list = Array.isArray(liked) ? liked : [];
    setTweets(list);
    setLikedIds(new Set(list.map((t) => Number(t.id)).filter(Number.isFinite)));
    setRetweetedIds(new Set());
    setRetweetIdByTweetId(new Map());
  }, [uid]);

  const loadRetweets = useCallback(async () => {
    // retweet kayıtları
    const rows = await retweetService.findRetweet();
    const mine = Array.isArray(rows)
      ? rows.filter((x) => Number(x.userId) === Number(uid))
      : [];

    // tweetId’leri topla
    const tweetIds = mine
      .map((x) => Number(x.tweetId))
      .filter((v) => Number.isFinite(v));

    // tweet objelerini tek tek çek
    const fetched = await Promise.all(
      tweetIds.map((id) => tweetService.findTweet(id).catch(() => null))
    );
    const list = fetched.filter(Boolean);
    setTweets(list);

    //ikon state’leri
    setRetweetedIds(new Set(tweetIds));
    setRetweetIdByTweetId(
      new Map(
        mine
          .map((x) => [Number(x.tweetId), Number(x.id)])
          .filter(([tId, rId]) => Number.isFinite(tId) && Number.isFinite(rId))
      )
    );
    setLikedIds(new Set());
  }, [uid]);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      if (!uid) throw new Error("Kullanıcı oturumu bulunamadı.");
      if (active === "posts") await loadPosts();
      else if (active === "likes") await loadLikes();
      else await loadRetweets();
    } catch (err) {
      notifyError(
        err?.response?.data?.message || err?.message || "Profil yüklenemedi."
      );
    } finally {
      setLoading(false);
    }
  }, [active, uid, loadPosts, loadLikes, loadRetweets]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  return (
    <div className="x-shell">
      <aside className="x-left">
        <Sidebar currentUser={currentUser} />
      </aside>

      <main className="x-center">
        <header className="x-center-header">
          <div className="x-profile-head">
            <div className="x-profile-title">
              @{currentUser?.id || "Profil"}
            </div>
          </div>
          <div className="x-tabs">
            <button
              className={`x-tab ${active === "posts" ? "active" : ""}`}
              onClick={() => setActive("posts")}
            >
              Post
            </button>
            <button
              className={`x-tab ${active === "likes" ? "active" : ""}`}
              onClick={() => setActive("likes")}
            >
              Like
            </button>
            <button
              className={`x-tab ${active === "retweets" ? "active" : ""}`}
              onClick={() => setActive("retweets")}
            >
              Retweet
            </button>
          </div>
        </header>

        <section className="x-feed">
          {loading && <div className="x-muted">Yükleniyor…</div>}
          {!loading && tweets.length === 0 && (
            <div className="x-muted">Bu sekmede içerik bulunamadı.</div>
          )}

          {tweets.map((t) => (
            <TweetCard
              key={t.id}
              tweet={t}
              currentUser={currentUser}
              likedIds={likedIds}
              retweetedIds={retweetedIds}
              retweetIdByTweetId={retweetIdByTweetId}
              onDeleted={(id) =>
                setTweets((prev) => prev.filter((x) => x.id !== id))
              }
              onPatched={(next) =>
                setTweets((prev) =>
                  prev.map((x) => (x.id === next.id ? next : x))
                )
              }
            />
          ))}
        </section>
      </main>

      <aside className="x-right">
        <div className="x-right-box">
          <h3>Gündem</h3>
          <ul>
            <li>#react</li>
            <li>#vite</li>
            <li>#springboot</li>
          </ul>
        </div>
      </aside>
    </div>
  );
}
