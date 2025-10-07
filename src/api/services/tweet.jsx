import http from "../http";

export const tweetService = {
  create(payload) {
    // payload: { content, ... } backend DTO’una göre eşle
    return http.post("/tweet", payload).then((r) => r.data);
  },

  findById(id) {
    // Controller’da @RequestParam Long id kullandın:
    return http.get("/tweet/findById", { params: { id } }).then((r) => r.data);
    // Eğer path param olsaydı: return http.get(`/tweet/${id}`).then(r=>r.data);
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
};
