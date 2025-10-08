import http from "../http";

export const commentService = {
  create(payload) {
    // { tweetId, content,userId }
    return http.post("/comment", payload).then((r) => r.data);
  },
  update(id, payload) {
    return http.put(`/comment/${id}`, payload).then((r) => r.data);
  },
  remove(id) {
    return http.delete(`/comment/${id}`).then((r) => r.data);
  },
  byTweetId(tweetId) {
    const tid = Number(tweetId);
    if (!tid) return Promise.reject(new Error("tweetId zorunludur."));
    return http
      .get("/comment/byTweet", { params: { tweetId: tid } })
      .then((r) => r.data);
  },
};
