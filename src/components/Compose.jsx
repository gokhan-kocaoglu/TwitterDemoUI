import { useState } from "react";
import { tweetService } from "../api/services/tweet";
import { notifyError } from "../utils/toast";

export default function Compose({ currentUser, onCreated }) {
  const [text, setText] = useState("");
  const [posting, setPosting] = useState(false);

  const canPost = text.trim().length > 0 && text.trim().length <= 280;

  const post = async () => {
    if (!canPost || posting) return;
    setPosting(true);
    try {
      // DTO: backend'ine göre eşle. Varsayım: { content: string }
      const created = await tweetService.create({ content: text.trim() });
      setText("");
      onCreated?.(created);
    } catch (err) {
      notifyError(err?.response?.data?.message || "Tweet gönderilemedi.");
    } finally {
      setPosting(false);
    }
  };

  return (
    <div className="x-compose">
      <div className="x-compose-row">
        <div className="x-avatar">
          {(currentUser?.userName || "?").charAt(0).toUpperCase()}
        </div>
        <textarea
          className="x-compose-input"
          placeholder="Neler oluyor?"
          maxLength={280}
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
      </div>
      <div className="x-compose-actions">
        <div className="x-count">{text.length}/280</div>
        <button
          className="x-btn-primary"
          disabled={!canPost || posting}
          onClick={post}
        >
          {posting ? "Gönderiliyor…" : "Post"}
        </button>
      </div>
    </div>
  );
}
