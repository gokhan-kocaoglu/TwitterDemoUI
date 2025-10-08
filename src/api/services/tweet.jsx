import http from "../http";
import { getCurrentUserId } from "../userIdentity";

export const tweetService = {
  create(payload) {
    const userId = getCurrentUserId();
    return http.post("/tweet", { ...payload, userId }).then((r) => r.data);
  },

  findById(id) {
    return http.get("/tweet/findById", { params: { id } }).then((r) => r.data);
  },

  findByUserId(userId) {
    return http
      .get("/tweet/findByUserId", { params: { userId } })
      .then((r) => r.data);
  },

  update(id, payload) {
    // Controller’da muhtemelen @PutMapping("/{id}")
    return http.put(`/tweet/${id}`, payload).then((r) => r.data);
  },

  remove(id) {
    return http.delete(`/tweet/${id}`).then((r) => r.data);
  },

  findTweet(id) {
    return http.get(`/tweet/${id}`).then((r) => r.data);
  },

  list() {
    return http.get("/tweet").then((r) => r.data);
  },
};
