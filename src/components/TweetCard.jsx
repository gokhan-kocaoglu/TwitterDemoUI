import { useState, useEffect } from "react";
import { likeService } from "../api/services/like";
import { retweetService } from "../api/services/retweet";
import { commentService } from "../api/services/comment";
import { notifyError } from "../utils/toast";
import { tweetService } from "../api/services/tweet";
import { formatInTimeZone } from "date-fns-tz";

export default function TweetCard({
  tweet,
  likedIds,
  currentUser,
  onDeleted,
  onPatched,
}) {
  // LIKE state
  const [liking, setLiking] = useState(false);
  const [liked, setLiked] = useState(likedIds?.has(tweet.id) ?? false);
  const [likeCount, setLikeCount] = useState(tweet.likeCount ?? 0);

  useEffect(() => {
    if (likedIds) setLiked(likedIds.has(tweet.id));
  }, [likedIds, tweet.id]);

  // RETWEET state
  const [retweeting, setRetweeting] = useState(false);

  // COMMENT state
  const [commenting, setCommenting] = useState(false);
  const [commentOpen, setCommentOpen] = useState(false);
  const [commentText, setCommentText] = useState("");
  const [comments, setComments] = useState([]); // yorum listesi
  const [commentsLoading, setCommentsLoading] = useState(false);
  const [commentsLoaded, setCommentsLoaded] = useState(false); // lazy fetch kontrolü

  const date = formatInTimeZone(
    tweet.createDate,
    "Europe/Istanbul",
    "dd.MM.yyyy HH:mm:ss"
  );

  const toggleLike = async () => {
    if (liking) return;
    setLiking(true);
    try {
      if (liked) {
        await likeService.unlike(tweet.id);
        setLiked(false);
        setLikeCount((c) => Math.max(0, c - 1));
        onPatched?.({
          ...tweet,
          likeCount: Math.max(0, (tweet.likeCount ?? 0) - 1),
        });
      } else {
        await likeService.like(tweet.id);
        setLiked(true);
        setLikeCount((c) => c + 1);
        onPatched?.({ ...tweet, likeCount: (tweet.likeCount ?? 0) + 1 });
      }
    } catch (err) {
      notifyError(err?.message || "Beğeni işlemi başarısız.");
    } finally {
      setLiking(false);
    }
  };

  const doRetweet = async () => {
    if (retweeting) return;
    setRetweeting(true);
    try {
      await retweetService.retweet({ tweetId: tweet.id }); // DTO'n böyleyse
      onPatched?.({
        ...tweet,
        retweetCount: (tweet.retweetCount || 0) + 1,
        retweetedByMe: true,
      });
    } catch (err) {
      notifyError(err?.message || "Retweet başarısız.");
    } finally {
      setRetweeting(false);
    }
  };

  const openComments = async () => {
    const willOpen = !commentOpen;
    setCommentOpen(willOpen);
    if (willOpen && !commentsLoaded) {
      setCommentsLoading(true);
      try {
        // Beklenen DTO (örnek): [{id, content, userId, userName, createDate}, ...]
        const list = await commentService.byTweetId(tweet.id);
        setComments(Array.isArray(list) ? list : []);
        setCommentsLoaded(true);
      } catch (err) {
        notifyError(err?.message || "Yorumlar yüklenemedi.");
      } finally {
        setCommentsLoading(false);
      }
    }
  };

  const doComment = async () => {
    if (commenting || !commentText.trim()) return;
    setCommenting(true);
    try {
      const payload = { tweetId: tweet.id, content: commentText.trim() }; // backend sözleşmesine uygun
      const created = await commentService.create(payload);

      // Optimistik ekleme (created dönüyorsa onu, dönmüyorsa minimal obje ekle)
      setComments((prev) => [
        ...(prev || []),
        created?.id
          ? created
          : {
              id: Math.random().toString(36).slice(2),
              content: commentText.trim(),
              userId: currentUser?.id,
              userName: currentUser?.userName ?? "Sen",
              createDate: new Date().toISOString(),
            },
      ]);

      onPatched?.({ ...tweet, commentCount: (tweet.commentCount || 0) + 1 });
      setCommentText("");
    } catch (err) {
      notifyError(err?.message || "Yorum gönderilemedi.");
    } finally {
      setCommenting(false);
    }
  };

  const canDelete = currentUser?.id === tweet.userId;

  return (
    <article className="x-tweet">
      <div className="x-avatar">
        {(tweet.userName || "?").charAt(0).toUpperCase()}
      </div>
      <div className="x-tweet-body">
        <header className="x-tweet-head">
          <span className="x-tweet-user">{tweet.userName}</span>
          <span className="x-tweet-meta"> · {date}</span>
        </header>

        <p className="x-tweet-text">{tweet.content}</p>

        <footer className="x-tweet-actions">
          <button
            className={`x-ico ${liked ? "active" : ""}`}
            onClick={toggleLike}
            disabled={liking}
            aria-pressed={liked}
          >
            <i className="fa fa-heart" /> <span>{likeCount}</span>
          </button>

          <button className="x-ico" onClick={openComments}>
            <i className="fa fa-comment-o" />{" "}
            <span>{tweet.commentCount ?? 0}</span>
          </button>

          <button
            className={`x-ico ${tweet.retweetedByMe ? "active" : ""}`}
            onClick={doRetweet}
            disabled={retweeting}
          >
            <i className="fa fa-retweet" />{" "}
            <span>{tweet.retweetCount ?? 0}</span>
          </button>

          {canDelete && (
            <button
              className="x-ico danger"
              onClick={async () => {
                try {
                  await tweetService.remove(tweet.id);
                  onDeleted?.(tweet.id);
                } catch {
                  notifyError("Silme işlemi başarısız.");
                }
              }}
            >
              <i className="fa fa-trash" />
            </button>
          )}
        </footer>

        {/* YORUMLAR BÖLÜMÜ */}
        {commentOpen && (
          <div className="x-comments">
            {/* Liste */}
            <div className="x-comments-list">
              {commentsLoading && (
                <div className="x-muted">Yorumlar yükleniyor…</div>
              )}
              {!commentsLoading && comments.length === 0 && (
                <div className="x-muted">Bu tweete ilk yorumu sen yaz.</div>
              )}
              {!commentsLoading &&
                comments.map((c) => (
                  <div key={c.id} className="x-comment-item">
                    <div className="x-avatar sm">
                      {(c.userName || "?").charAt(0).toUpperCase()}
                    </div>
                    <div className="x-comment-body">
                      <div className="x-comment-head">
                        <span className="x-comment-user">
                          {c.userName ?? "Kullanıcı"}
                        </span>
                        <span className="x-comment-meta">
                          ·{" "}
                          {formatInTimeZone(
                            c.createDate,
                            "Europe/Istanbul",
                            "dd.MM.yyyy HH:mm"
                          )}
                        </span>
                      </div>
                      <div className="x-comment-text">{c.content}</div>
                    </div>
                  </div>
                ))}
            </div>

            {/* Yeni yorum */}
            <div className="x-comment-box">
              <input
                className="x-comment-input"
                placeholder="Yanıtını yaz…"
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
              />
              <button
                className="x-btn"
                disabled={commenting || !commentText.trim()}
                onClick={doComment}
              >
                {commenting ? "Gönderiliyor…" : "Yanıtla"}
              </button>
            </div>
          </div>
        )}
      </div>
    </article>
  );
}
