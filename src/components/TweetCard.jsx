import { useState, useEffect, useRef } from "react";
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
  retweetedIds,
  retweetIdByTweetId,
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

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") closeMenus();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  // RETWEET state
  const [retweeting, setRetweeting] = useState(false);
  const [retweeted, setRetweeted] = useState(
    retweetedIds?.has(tweet.id) ?? false
  );
  const [retweetCount, setRetweetCount] = useState(tweet.retweetCount ?? 0);
  const [retweetId, setRetweetId] = useState(
    retweetIdByTweetId?.get?.(tweet.id) ?? null
  );

  useEffect(() => {
    if (retweetedIds) setRetweeted(retweetedIds.has(tweet.id));
    if (retweetIdByTweetId?.get)
      setRetweetId(retweetIdByTweetId.get(tweet.id) ?? null);
  }, [retweetedIds, retweetIdByTweetId, tweet.id]);

  const toggleRetweet = async () => {
    if (retweeting) return;
    setRetweeting(true);
    try {
      if (retweeted) {
        // Geri alırken retweetId şart; elimizde var:
        if (retweetId == null) {
          // güvenlik: fallback; ama normalde map'ten gelmiş olacak
          notifyError("Retweet kimliği bulunamadı.");
        } else {
          await retweetService.undoRetweet(retweetId);
          setRetweeted(false);
          setRetweetId(null);
          setRetweetCount((c) => Math.max(0, c - 1));
          onPatched?.({
            ...tweet,
            retweetedByMe: false,
            retweetCount: Math.max(0, (tweet.retweetCount ?? 0) - 1),
          });
        }
      } else {
        // İlk retweet: backend retweet kaydını döner
        const created = await retweetService.retweet(tweet.id);
        setRetweetId(created?.id ?? null);
        setRetweeted(true);
        setRetweetCount((c) => c + 1);
        onPatched?.({
          ...tweet,
          retweetedByMe: true,
          retweetCount: (tweet.retweetCount ?? 0) + 1,
        });
      }
    } catch (err) {
      notifyError(err?.message || "Retweet işlemi başarısız.");
    } finally {
      setRetweeting(false);
    }
  };

  // COMMENT state
  const [commenting, setCommenting] = useState(false);
  const [commentOpen, setCommentOpen] = useState(false);
  const [commentText, setCommentText] = useState("");
  const [comments, setComments] = useState([]); // yorum listesi
  const [commentsLoading, setCommentsLoading] = useState(false);
  const [commentsLoaded, setCommentsLoaded] = useState(false);

  const [menuFor, setMenuFor] = useState(null); // açık olan menü: commentId
  const [editingId, setEditingId] = useState(null); // düzenlenen yorum id
  const [editText, setEditText] = useState(""); // düzenleme texti
  const [editSaving, setEditSaving] = useState(false); // düzenleme kaydet loading
  const [deletingId, setDeletingId] = useState(null); // silinen yorum id (loading)

  const openMenu = (idKey) =>
    setMenuFor((cur) => (cur === idKey ? null : idKey));

  useEffect(() => {
    if (menuFor == null) return;

    const onDocMouseDown = (e) => {
      const wrap = menuRefs.current[String(menuFor)];
      if (!wrap) return closeMenus();
      const target = e.target;
      if (wrap.contains(target)) return;
      closeMenus();
    };

    document.addEventListener("mousedown", onDocMouseDown);
    return () => document.removeEventListener("mousedown", onDocMouseDown);
  }, [menuFor]);

  const closeMenus = () => setMenuFor(null);

  const menuRefs = useRef({});

  const startEdit = (comment) => {
    setEditingId(comment.id);
    setEditText(comment.content);
    closeMenus();
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditText("");
    closeMenus();
  };

  const saveEdit = async (comment) => {
    if (!editText.trim()) return;
    setEditSaving(true);
    try {
      const updated = await commentService.update(comment.id, {
        content: editText.trim(),
      });
      setComments((prev) =>
        prev.map((c) =>
          c.id === comment.id
            ? {
                ...c,
                content: updated?.content ?? editText.trim(),
                updateDate: new Date().toISOString(),
              }
            : c
        )
      );
      cancelEdit(); // içinde closeMenus() çağrılıyor
    } catch (err) {
      notifyError(err?.message || "Yorum güncellenemedi.");
    } finally {
      setEditSaving(false);
    }
  };

  const removeComment = async (comment) => {
    if (!window.confirm("Yorumu silmek istiyor musun?")) return;
    setDeletingId(comment.id);
    try {
      await commentService.remove(comment.id);
      setComments((prev) => prev.filter((c) => c.id !== comment.id));
      onPatched?.({
        ...tweet,
        commentCount: Math.max(0, (tweet.commentCount || 0) - 1),
      });
    } catch (err) {
      notifyError(err?.message || "Yorum silinemedi.");
    } finally {
      setDeletingId(null);
      closeMenus();
    }
  };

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

  const openComments = async () => {
    const willOpen = !commentOpen;
    setCommentOpen(willOpen);
    if (willOpen && !commentsLoaded) {
      setCommentsLoading(true);
      try {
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
      const payload = { tweetId: tweet.id, content: commentText.trim() };
      const created = await commentService.create(payload);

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
            className={`x-ico ${retweeted ? "active" : ""}`}
            onClick={toggleRetweet}
            disabled={retweeting}
          >
            <i className="fa fa-retweet" /> <span>{retweetCount}</span>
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
            <div className="x-comments-list">
              {commentsLoading && (
                <div className="x-muted">Yorumlar yükleniyor…</div>
              )}
              {!commentsLoading && comments.length === 0 && (
                <div className="x-muted">Bu tweete ilk yorumu sen yaz.</div>
              )}

              {!commentsLoading &&
                comments.map((c) => {
                  const idKey = String(c.id);
                  const mine = currentUser?.id === c.userName;
                  const isEditing = editingId === c.id;
                  const isMenuOpen = menuFor === idKey;

                  return (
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

                          {mine && (
                            <div
                              className="x-cmenu-wrap"
                              ref={(el) => (menuRefs.current[c.id] = el)}
                            >
                              <button
                                className="x-ellipsis"
                                aria-label="yorum menüsü"
                                onClick={() => openMenu(idKey)}
                              >
                                …
                              </button>
                              {isMenuOpen && (
                                <div className="x-cmenu">
                                  <button
                                    className="x-cmenu-item"
                                    onClick={() => startEdit(c)}
                                  >
                                    Düzenle
                                  </button>
                                  <button
                                    className="x-cmenu-item danger"
                                    disabled={deletingId === c.id}
                                    onClick={() => removeComment(c)}
                                  >
                                    {deletingId === c.id ? "Siliniyor…" : "Sil"}
                                  </button>
                                </div>
                              )}
                            </div>
                          )}
                        </div>

                        {/* İçerik / Edit modu */}
                        {!isEditing ? (
                          <div className="x-comment-text">{c.content}</div>
                        ) : (
                          <div className="x-comment-edit">
                            <textarea
                              className="x-comment-textarea"
                              value={editText}
                              onChange={(e) => setEditText(e.target.value)}
                              rows={3}
                            />
                            <div className="x-comment-edit-actions">
                              <button
                                className="x-btn"
                                onClick={cancelEdit}
                                disabled={editSaving}
                              >
                                İptal
                              </button>
                              <button
                                className="x-btn-primary"
                                onClick={() => saveEdit(c)}
                                disabled={editSaving || !editText.trim()}
                              >
                                {editSaving ? "Kaydediliyor…" : "Kaydet"}
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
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
