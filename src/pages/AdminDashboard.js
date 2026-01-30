import { useState, useEffect } from "react";
import { listComplaints, updateComplaintStatus, getClusters } from "../services/issues";

function StatusBadge({ status }) {
  const badges = {
    "Pending": "🟡 Pending",
    "Approved": "🔵 In Progress",
    "Completed": "🟢 Resolved",
    "Rejected": "🔴 Rejected",
  };
  return (
    <span className="text-sm font-medium">{badges[status] || status}</span>
  );
}

function UrgencyBadge({ urgency }) {
  const styles = {
    "High": "bg-error/20 text-error",
    "Medium": "bg-warning/20 text-warning",
    "Low": "bg-success/20 text-success",
  };
  return (
    <span className={`inline-flex items-center rounded-full px-2 py-1 text-xs font-medium ${styles[urgency] || styles["Low"]}`}>
      {urgency}
    </span>
  );
}

export function AdminDashboard() {
  const [complaints, setComplaints] = useState([]);
  const [filteredComplaints, setFilteredComplaints] = useState([]);
  const [clusters, setClusters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [categoryFilter, setCategoryFilter] = useState("");
  const [urgencyFilter, setUrgencyFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [updating, setUpdating] = useState(null);

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    filterComplaints();
  }, [complaints, categoryFilter, urgencyFilter, statusFilter]);

  async function loadData() {
    try {
      const [complaintsData, clustersData] = await Promise.all([
        listComplaints(),
        getClusters(),
      ]);
      setComplaints(complaintsData);
      setClusters(clustersData);
    } catch (err) {
      console.error("Failed to load data:", err);
    } finally {
      setLoading(false);
    }
  }

  function filterComplaints() {
    let filtered = [...complaints];

    if (categoryFilter) {
      filtered = filtered.filter((c) => c.category === categoryFilter);
    }
    if (urgencyFilter) {
      filtered = filtered.filter((c) => c.urgency === urgencyFilter);
    }
    if (statusFilter) {
      filtered = filtered.filter((c) => c.status === statusFilter);
    }

    setFilteredComplaints(filtered);
  }

  async function handleStatusUpdate(id, status, note = "") {
    setUpdating(id);
    try {
      await updateComplaintStatus(id, status, note);
      await loadData();
    } catch (err) {
      alert("Failed to update status: " + (err?.response?.data?.error || err.message));
    } finally {
      setUpdating(null);
    }
  }

  const categories = [...new Set(complaints.map((c) => c.category))];

  // Calculate analytics dynamically from complaints data
  const categoryCounts = complaints.reduce((acc, complaint) => {
    const cat = complaint?.category || "Other";
    acc[cat] = (acc[cat] || 0) + 1;
    return acc;
  }, {});

  const statusCounts = {
    "Pending": complaints.filter((c) => c?.status === "Pending").length,
    "Approved": complaints.filter((c) => c?.status === "Approved").length,
    "Completed": complaints.filter((c) => c?.status === "Completed").length,
    "Rejected": complaints.filter((c) => c?.status === "Rejected").length,
  };

  const highUrgencyCount = complaints.filter((c) => c?.urgency === "High").length;

  if (loading) {
    return (
      <div className="rounded-2xl border border-primary/20 bg-white p-8 text-center">
        <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent"></div>
        <p className="mt-4 text-gray-600">Loading complaints...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Analytics Overview */}
      <div className="rounded-2xl border border-primary/20 bg-white p-8 shadow-lg">
        <h2 className="font-heading text-xl font-bold text-primary mb-4">
          Internal Analytics
        </h2>

        {/* Complaints by Category */}
        <div className="mb-6">
          <h3 className="text-sm font-medium text-gray-700 mb-3">Complaints by Category</h3>
          <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
            {Object.entries(categoryCounts).map(([category, count]) => (
              <div key={category} className="rounded-lg border border-gray-200 bg-gray-50 p-4">
                <div className="text-xs font-medium text-gray-600 uppercase mb-1">{category}</div>
                <div className="text-2xl font-heading font-bold text-primary">{count}</div>
                <div className="text-xs text-gray-500 mt-1">
                  Rule-based NLP (Prototype – Replaceable with ML / CNN models)
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Complaints by Status */}
        <div className="mb-6">
          <h3 className="text-sm font-medium text-gray-700 mb-3">Complaints by Status</h3>
          <div className="grid gap-3 md:grid-cols-4">
            <div className="rounded-lg border border-gray-200 bg-gray-50 p-4">
              <div className="text-xs font-medium text-gray-600 uppercase mb-1">Pending</div>
              <div className="text-2xl font-heading font-bold text-warning">{statusCounts.Pending}</div>
            </div>
            <div className="rounded-lg border border-gray-200 bg-gray-50 p-4">
              <div className="text-xs font-medium text-gray-600 uppercase mb-1">In Progress</div>
              <div className="text-2xl font-heading font-bold text-accent">{statusCounts.Approved}</div>
            </div>
            <div className="rounded-lg border border-gray-200 bg-gray-50 p-4">
              <div className="text-xs font-medium text-gray-600 uppercase mb-1">Resolved</div>
              <div className="text-2xl font-heading font-bold text-success">{statusCounts.Completed}</div>
            </div>
            <div className="rounded-lg border border-gray-200 bg-gray-50 p-4">
              <div className="text-xs font-medium text-gray-600 uppercase mb-1">Rejected</div>
              <div className="text-2xl font-heading font-bold text-error">{statusCounts.Rejected}</div>
            </div>
          </div>
        </div>

        {/* High Urgency Trend */}
        <div>
          <h3 className="text-sm font-medium text-gray-700 mb-3">High Urgency Trend</h3>
          <div className="rounded-lg border border-error/20 bg-error/5 p-4">
            <div className="text-xs font-medium text-gray-600 uppercase mb-1">High Urgency Complaints</div>
            <div className="text-2xl font-heading font-bold text-error">{highUrgencyCount}</div>
            <div className="text-xs text-gray-500 mt-1">
              Rule-based NLP (Prototype – Replaceable with ML / CNN models)
            </div>
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-primary/20 bg-white p-8 shadow-lg">
        <h1 className="font-heading text-2xl font-bold text-primary mb-6">
          📋 Complaint Table
        </h1>

        {/* Filters */}
        <div className="grid gap-4 md:grid-cols-3 mb-6">
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">
              Filter by Category
            </label>
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm outline-none focus:border-accent focus:ring-2 focus:ring-accent/20"
            >
              <option value="">All Categories</option>
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">
              Filter by Urgency
            </label>
            <select
              value={urgencyFilter}
              onChange={(e) => setUrgencyFilter(e.target.value)}
              className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm outline-none focus:border-accent focus:ring-2 focus:ring-accent/20"
            >
              <option value="">All Urgency Levels</option>
              <option value="High">High Urgency</option>
              <option value="Medium">Medium</option>
              <option value="Low">Low</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">
              Filter by Status
            </label>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm outline-none focus:border-accent focus:ring-2 focus:ring-accent/20"
            >
              <option value="">All Statuses</option>
              <option value="Pending">Pending</option>
              <option value="Approved">In Progress</option>
              <option value="Completed">Resolved</option>
              <option value="Rejected">Rejected</option>
            </select>
          </div>
        </div>

        <div className="text-sm text-gray-600 mb-4">
          Showing <strong>{filteredComplaints.length}</strong> of <strong>{complaints.length}</strong> complaints
        </div>

        {/* Clustering Info */}
        {clusters.length > 0 && (
          <div className="mb-6 rounded-lg border border-accent bg-blue-50 p-4">
            <h3 className="font-medium text-accent mb-2">AI Clustering Analysis</h3>
            <div className="space-y-2 text-sm">
              {clusters.slice(0, 3).map((cluster) => (
                <div key={cluster._id} className="text-gray-700">
                  <span className="font-medium">Cluster: {cluster.category} Issues – {cluster.location}</span>
                  <span className="ml-2 text-gray-600">
                    ({cluster.count} complaints, {cluster.highUrgencyCount} High urgency)
                  </span>
                  {cluster.highUrgencyCount / cluster.count >= 0.6 && (
                    <span className="ml-2 text-xs text-error">
                      💡 Urgency Pattern: High (auto-marking similar complaints as High Priority)
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Complaints Table */}
      <div className="rounded-2xl border border-primary/20 bg-white shadow-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-primary/10">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-700 uppercase">Complaint ID</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-700 uppercase">Category (AI)</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-700 uppercase">Urgency</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-700 uppercase">Location</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-700 uppercase">Status</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-700 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {filteredComplaints.length === 0 ? (
                <tr>
                  <td colSpan="6" className="px-4 py-8 text-center text-gray-500">
                    No complaints match the selected filters
                  </td>
                </tr>
              ) : (
                filteredComplaints.map((complaint) => (
                  <tr key={complaint._id || complaint.complaintId} className="hover:bg-gray-50">
                    <td className="px-4 py-3 text-sm font-mono font-medium text-primary">
                      {complaint.complaintId}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-900">
                      {complaint.category}
                      <div className="text-xs text-gray-500 mt-1">
                        Rule-based NLP (Prototype – Replaceable with ML / CNN models)
                      </div>
                      {complaint.clusterId && (
                        <div className="text-xs text-gray-500 mt-1">
                          Cluster: {complaint.clusterId}
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <UrgencyBadge urgency={complaint.urgency} />
                      <div className="text-xs text-gray-500 mt-1">
                        Rule-based NLP (Prototype – Replaceable with ML / CNN models)
                      </div>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-700">
                      {complaint.location}
                      {(complaint.imageBase64 || complaint.image?.dataUrl) && (
                        <div className="mt-2">
                          <img
                            src={complaint.imageBase64 || complaint.image?.dataUrl}
                            alt="Complaint"
                            className="h-16 w-16 rounded object-cover border border-gray-200"
                          />
                          <div className="text-xs text-gray-500 mt-1">
                            Faces & vehicle numbers are auto-blurred (OpenCV – production ready)
                          </div>
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={complaint.status} />
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap gap-2">
                        {complaint.status === "Pending" && (
                          <button
                            onClick={() => handleStatusUpdate(complaint.complaintId, "Approved", "Complaint approved")}
                            disabled={updating === complaint.complaintId}
                            className="rounded-lg border border-accent bg-accent/10 px-2 py-1 text-xs font-medium text-accent hover:bg-accent/20 disabled:opacity-50"
                          >
                            Approve
                          </button>
                        )}
                        {complaint.status !== "Completed" && complaint.status !== "Rejected" && (
                          <button
                            onClick={() => handleStatusUpdate(complaint.complaintId, "Completed", "Issue resolved")}
                            disabled={updating === complaint.complaintId}
                            className="rounded-lg border border-success bg-success/10 px-2 py-1 text-xs font-medium text-success hover:bg-success/20 disabled:opacity-50"
                          >
                            Complete
                          </button>
                        )}
                        {complaint.status !== "Rejected" && (
                          <button
                            onClick={() => handleStatusUpdate(complaint.complaintId, "Rejected", "Complaint rejected")}
                            disabled={updating === complaint.complaintId}
                            className="rounded-lg border border-error bg-error/10 px-2 py-1 text-xs font-medium text-error hover:bg-error/20 disabled:opacity-50"
                          >
                            Reject
                          </button>
                        )}
                        {complaint.urgency === "High" && (
                          <button
                            onClick={() => handleStatusUpdate(complaint.complaintId, complaint.status, "Escalated to higher authority")}
                            disabled={updating === complaint.complaintId}
                            className="rounded-lg border border-error bg-error/10 px-2 py-1 text-xs font-medium text-error hover:bg-error/20 disabled:opacity-50"
                          >
                            🚨 Escalate
                          </button>
                        )}
                        {updating === complaint.complaintId && (
                          <span className="text-xs text-gray-500">Updating...</span>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

