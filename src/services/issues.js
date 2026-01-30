import { api } from "./api";

export async function createComplaint(payload) {
  const res = await api.post("/api/complaints", payload);
  return res.data;
}

export async function getComplaintById(id) {
  const res = await api.get(`/api/complaints/${encodeURIComponent(id)}`);
  return res.data;
}

export async function listComplaints() {
  const res = await api.get("/api/complaints");
  return res.data;
}

export async function updateComplaintStatus(id, status, note = "") {
  const res = await api.patch(`/api/complaints/${encodeURIComponent(id)}/status`, {
    status,
    note,
  });
  return res.data;
}

export async function submitFeedback(id, rating, comment = "") {
  const res = await api.post(`/api/complaints/${encodeURIComponent(id)}/feedback`, {
    rating,
    comment,
  });
  return res.data;
}

export async function getClusters() {
  const res = await api.get("/api/clusters");
  return res.data;
}
