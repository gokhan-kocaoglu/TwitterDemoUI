import { useCallback, useEffect, useMemo, useState } from "react";
import Sidebar from "../components/Sidebar";
import Compose from "../components/Compose";
import TweetCard from "../components/TweetCard";
import { authService } from "../api/services/auth";
import { tweetService } from "../api/services/tweet";
import { notifyError } from "../utils/toast";
import { likeService } from "../api/services/like";
import { getCurrentUserId } from "../api/userIdentity";
import { retweetService } from "../api/services/retweet";

export default function Home() {
  const session = authService.getSession();
  const currentUser = useMemo(() => session?.user || null, [session]);
  const [tweets, setTweets] = useState([]);
  const [likedIds, setLikedIds] = useState(() => new Set());
  const [loading, setLoading] = useState(true);

  const [retweetedIds, setRetweetedIds] = useState(new Set());
  const [retweetIdByTweetId, setRetweetIdByTweetId] = useState(new Map());

  const loadFeed = useCallback(async () => {
    setLoading(true);
    try {
      const list = await tweetService.list();

      let likedIdsArr = [];
      const uid = getCurrentUserId();
      if (uid) {
        const res = await likeService.getByUser(uid);
        if (Array.isArray(res)) {
          likedIdsArr = res
            .map((t) => t && (t.id ?? t.tweetId)) // id varsa onu, yoksa tweetId
            .filter((v) => v !== undefined && v !== null)
            .map((v) => Number(v)); // "4" gibi string gelirse normalize et
        }
      }

      // --- RETWEETS ---
      let retweetedIdsArr = [];
      let pairs = []; // [ [tweetId, retweetId], ... ]
      if (uid) {
        const ret = await retweetService.findRetweet(uid);
        if (Array.isArray(ret)) {
          retweetedIdsArr = ret
            .map((x) => Number(x?.tweetId))
            .filter((v) => Number.isFinite(v));
          pairs = ret
            .map((x) => [Number(x?.tweetId), Number(x?.id)])
            .filter(
              ([tId, rId]) => Number.isFinite(tId) && Number.isFinite(rId)
            );
        }
      }
      setRetweetedIds(new Set(retweetedIdsArr));
      setRetweetIdByTweetId(new Map(pairs));

      setLikedIds(new Set(likedIdsArr));
      setTweets(list || []);
    } catch (err) {
      notifyError(err?.response?.data?.message || "Tweetler yüklenemedi.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadFeed();
  }, [loadFeed]);

  const handleCreated = async (newTweet) => {
    setTweets((prev) => [newTweet, ...prev]);
  };

  const handleDeleted = async (id) => {
    setTweets((prev) => prev.filter((t) => t.id !== id));
  };

  const handlePatched = async (patched) => {
    setTweets((prev) => prev.map((t) => (t.id === patched.id ? patched : t)));
  };

  return (
    <div className="x-shell">
      {/* Sol sütun */}
      <aside className="x-left">
        <Sidebar
          currentUser={currentUser}
          onLoggedOut={() => window.location.assign("/login")}
        />
      </aside>

      {/* Orta sütun */}
      <main className="x-center">
        <header className="x-center-header">Ana Sayfa</header>

        <section className="x-compose-wrap">
          <Compose currentUser={currentUser} onCreated={handleCreated} />
        </section>

        <section className="x-feed">
          {loading && <div className="x-muted">Yükleniyor…</div>}
          {!loading && tweets.length === 0 && (
            <div className="x-muted">Gösterilecek tweet yok.</div>
          )}

          {tweets.map((tweet) => (
            <TweetCard
              key={tweet.id}
              tweet={tweet}
              likedIds={likedIds}
              currentUser={currentUser}
              retweetedIds={retweetedIds}
              retweetIdByTweetId={retweetIdByTweetId}
              onDeleted={handleDeleted}
              onPatched={handlePatched}
            />
          ))}
        </section>
      </main>

      {/* Sağ sütun */}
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
