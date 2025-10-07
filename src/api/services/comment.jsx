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
};
