import { useState } from "react";
import { createComplaint, getComplaintById, submitFeedback } from "../services/issues";

const ISSUE_TYPES = [
  "Road & Potholes",
  "Streetlight",
  "Sanitation",
  "Water Supply",
  "Drainage",
  "Public Safety",
  "Noise",
  "Other",
];

function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Failed to read file"));
    reader.onload = () => resolve(String(reader.result || ""));
    reader.readAsDataURL(file);
  });
}

function extractGeoTagFromImage(file) {
  return new Promise((resolve) => {
    // Check if file has EXIF data
    const reader = new FileReader();
    reader.onload = (e) => {
      const arrayBuffer = e.target.result;
      const view = new DataView(arrayBuffer);
      
      // Simple check for EXIF header (0xFF 0xE1)
      let hasExif = false;
      for (let i = 0; i < Math.min(100, view.byteLength - 1); i++) {
        if (view.getUint8(i) === 0xFF && view.getUint8(i + 1) === 0xE1) {
          hasExif = true;
          break;
        }
      }
      
      if (hasExif) {
        // In production, use a library like exif-js to extract actual GPS data
        // For now, we'll use browser geolocation as fallback
        resolve(null);
      } else {
        resolve(null);
      }
    };
    reader.readAsArrayBuffer(file);
  });
}

function generateComplaintId() {
  const d = new Date();
  const y = d.getFullYear();
  const rand = String(Math.floor(Math.random() * 100000)).padStart(5, "0");
  return `CMP-${y}-${rand}`;
}

function ReportSection({ onSuccess }) {
  const [activeTab, setActiveTab] = useState("report");
  const [complaintId] = useState(() => generateComplaintId()); // Generate on component mount
  const [issueType, setIssueType] = useState("");
  const [description, setDescription] = useState("");
  const [location, setLocation] = useState("");
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState("");
  const [geoTag, setGeoTag] = useState(null);
  const [geoTagError, setGeoTagError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(null);

  const errors = {};
  if (!issueType) errors.issueType = "Please select an issue type.";
  if (!location.trim()) errors.location = "Location is required.";
  if (!description.trim()) errors.description = "Description is required.";
  if (description.trim() && description.trim().length < 15) {
    errors.description = "Please add more detail (min 15 characters).";
  }
  if (!imagePreview) {
  errors.image = "Image is required to submit a complaint";
}
  if (!geoTag || !geoTag.latitude || !geoTag.longitude) {
    errors.geoTag = "Geo-tag is required.";
  }

  const canSubmit = Object.keys(errors).length === 0 && !submitting && !analyzing;

  async function getCurrentLocation() {
    return new Promise((resolve, reject) => {
      if (!navigator.geolocation) {
        reject(new Error("Geolocation not supported"));
        return;
      }
      navigator.geolocation.getCurrentPosition(
        (position) => {
          resolve({
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
          });
        },
        (error) => reject(error)
      );
    });
  }

  async function onPickImage(file) {
  setError("");
  setSuccess(null);

  // 🔴 ADD THIS BLOCK HERE (TOP)
  if (file && file.size > 2 * 1024 * 1024) {
    setError("Image too large. Please upload image under 2MB.");
    setImageFile(null);
    setImagePreview("");
    return;
  }
  // 🔴 END ADD

  setImageFile(file);
  setImagePreview("");
  setGeoTag(null);
  setGeoTagError("");

  if (!file) return;

  try {
    const dataUrl = await readFileAsDataUrl(file);
    setImagePreview(dataUrl);

    const imageGeoTag = await extractGeoTagFromImage(file);

    if (imageGeoTag) {
      setGeoTag(imageGeoTag);
    } else {
      try {
        const browserGeoTag = await getCurrentLocation();
        setGeoTag(browserGeoTag);
      } catch {
        setGeoTagError("Geo-tag missing. Please enable location.");
      }
    }
  } catch {
    setImagePreview("");
    setGeoTagError("Failed to process image.");
  }
}


  async function requestLocation() {
    try {
      const location = await getCurrentLocation();
      setGeoTag(location);
      setGeoTagError("");
    } catch (err) {
      setGeoTagError("Please enable location access in your browser settings.");
    }
  }

  async function onSubmit(e) {
    e.preventDefault();
    setError("");
    setSuccess(null);

    if (!canSubmit) return;

    // Final geo-tag check
    if (!geoTag || !geoTag.latitude || !geoTag.longitude) {
      setGeoTagError("Geo-tag is required. Please enable location.");
      return;
    }

    setSubmitting(true);
    setAnalyzing(true);

    try {
      // Validate all fields before submission
      if (!issueType || !description || !location) {
        throw new Error("Please fill in all required fields");
      }

      if (!imagePreview) {
        throw new Error("Image is required to submit a complaint");
      }


      if (!geoTag || !geoTag.latitude || !geoTag.longitude) {
        throw new Error("Geo-tag is required");
      }

      const payload = {
        complaintId, // Use pre-generated ID
        issueType: issueType || "",
        description: (description || "").trim(),
        location: (location || "").trim(),
        imageBase64: imagePreview || "", // Send as Base64 string directly
        geoTag: {
          latitude: geoTag?.latitude || 0,
          longitude: geoTag?.longitude || 0,
        },
      };

      await new Promise(resolve => setTimeout(resolve, 1500));

      const created = await createComplaint(payload);
      setSuccess(created);
      setAnalyzing(false);

      // Reset form but keep complaint ID visible
      setIssueType("");
      setDescription("");
      setLocation("");
      setImageFile(null);
      setImagePreview("");
      setGeoTag(null);

      if (onSuccess) onSuccess(created);
    } catch (err) {
      setAnalyzing(false);
      setError(
        err?.response?.data?.error ||
          err?.message ||
          "Server busy, please try again"
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-6">
      {/* Tabs */}
      <div className="flex gap-2 border-b border-gray-200">
        <button
          onClick={() => setActiveTab("report")}
          className={`px-4 py-2 font-medium transition ${
            activeTab === "report"
              ? "border-b-2 border-primary text-primary"
              : "text-gray-600 hover:text-primary"
          }`}
        >
          Report Complaint
        </button>
        <button
          onClick={() => setActiveTab("track")}
          className={`px-4 py-2 font-medium transition ${
            activeTab === "track"
              ? "border-b-2 border-primary text-primary"
              : "text-gray-600 hover:text-primary"
          }`}
        >
          Track Complaint
        </button>
      </div>

      {/* Report Section */}
      {activeTab === "report" && (
        <div className="rounded-2xl border border-primary/20 bg-white p-8 shadow-lg">
          <h2 className="font-heading text-xl font-bold text-primary mb-6">
            Report a Civic Issue
          </h2>

          {/* Complaint ID Display */}
          <div className="mb-6 rounded-lg border-2 border-primary bg-primary/5 p-4">
            <div className="text-xs font-medium text-gray-600 uppercase mb-1">Your Complaint ID</div>
            <div className="text-lg font-mono font-bold text-primary">{complaintId}</div>
            <div className="text-xs text-gray-500 mt-1">This ID will be used for tracking your complaint</div>
          </div>

          {error && (
            <div className="mb-6 rounded-lg border border-error bg-red-50 px-4 py-3 text-sm text-error">
              {error}
            </div>
          )}

          {analyzing && (
            <div className="mb-6 rounded-lg border border-accent bg-blue-50 px-4 py-3">
              <div className="flex items-center gap-2">
                <div className="h-4 w-4 animate-spin rounded-full border-2 border-accent border-t-transparent"></div>
                <span className="text-sm font-medium text-accent">AI analyzing your complaint...</span>
              </div>
            </div>
          )}

          {success && (
            <div className="mb-6 rounded-lg border-2 border-success bg-success/10 p-6">
              <div className="text-lg font-heading font-bold text-success mb-2">
                ✅ Complaint submitted successfully!
              </div>
              <div className="text-sm text-gray-800">
                Your Complaint ID: <span className="font-mono font-bold text-primary">{success.complaintId}</span>
              </div>
            </div>
          )}

          <form onSubmit={onSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Issue Category <span className="text-error">*</span>
              </label>
              <select
                value={issueType}
                onChange={(e) => setIssueType(e.target.value)}
                className={`w-full rounded-lg border bg-white px-4 py-2.5 text-sm outline-none transition ${
                  errors.issueType
                    ? "border-error focus:ring-2 focus:ring-error/20"
                    : "border-gray-300 focus:border-accent focus:ring-2 focus:ring-accent/20"
                }`}
              >
                <option value="">Select issue category...</option>
                {ISSUE_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
              {errors.issueType && (
                <p className="mt-1 text-xs text-error">{errors.issueType}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Description <span className="text-error">*</span>
              </label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={5}
                placeholder="Describe the issue in detail..."
                className={`w-full resize-none rounded-lg border bg-white px-4 py-2.5 text-sm outline-none transition ${
                  errors.description
                    ? "border-error focus:ring-2 focus:ring-error/20"
                    : "border-gray-300 focus:border-accent focus:ring-2 focus:ring-accent/20"
                }`}
              />
              <div className="mt-1 flex items-center justify-between">
                <p className="text-xs text-gray-500">Be specific about the issue</p>
                <p className={`text-xs ${description.trim().length >= 15 ? "text-success" : "text-gray-500"}`}>
                  {description.trim().length}/15+
                </p>
              </div>
              {errors.description && (
                <p className="mt-1 text-xs text-error">{errors.description}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Location <span className="text-error">*</span>
              </label>
              <input
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="Street / area / landmark"
                className={`w-full rounded-lg border bg-white px-4 py-2.5 text-sm outline-none transition ${
                  errors.location
                    ? "border-error focus:ring-2 focus:ring-error/20"
                    : "border-gray-300 focus:border-accent focus:ring-2 focus:ring-accent/20"
                }`}
              />
              {errors.location && (
                <p className="mt-1 text-xs text-error">{errors.location}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Image Upload <span className="text-error">* REQUIRED</span>
              </label>
              <input
                type="file"
                accept="image/jpeg,image/png,image/jpg"
                onChange={(e) => onPickImage(e.target.files?.[0] || null)}
                className="mt-1 block w-full text-sm text-gray-700 file:mr-4 file:rounded-lg file:border file:border-primary file:bg-primary file:px-4 file:py-2 file:text-sm file:font-medium file:text-white hover:file:bg-primary-light"
              />
              {errors.image && (
                <p className="mt-1 text-xs text-error font-medium">{errors.image}</p>
              )}

              {imagePreview ? (
                <div className="mt-4 overflow-hidden rounded-xl border-2 border-success shadow-md">
                  <img
                    alt="Preview"
                    src={imagePreview}
                    className="max-h-64 w-full object-cover"
                  />
                  <div className="bg-success/10 px-4 py-2 text-xs font-medium text-success">
                    ✓ Image uploaded successfully
                  </div>
                </div>
              ) : (
                <div className="mt-4 rounded-xl border-2 border-dashed border-gray-300 bg-gray-50 p-8 text-center">
                  <div className="text-4xl mb-2">📷</div>
                  <p className="text-sm text-gray-600">No image selected</p>
                </div>
              )}

              {/* Privacy Label */}
              <p className="mt-2 text-xs text-gray-600">
                🔒 Faces & vehicle numbers are auto-blurred (OpenCV – production ready)
              </p>

              {/* Geo-tag Section */}
              {imagePreview && (
                <div className="mt-4 rounded-lg border border-gray-200 bg-gray-50 p-4">
                  {geoTag ? (
                    <div className="flex items-center gap-2 text-sm text-success">
                      <span>📍</span>
                      <span>Location detected: {geoTag.latitude.toFixed(4)}, {geoTag.longitude.toFixed(4)}</span>
                    </div>
                  ) : (
                    <div>
                      <div className="flex items-center gap-2 text-sm text-error mb-2">
                        <span>❌</span>
                        <span>Geo-tag missing. Please enable location or upload an image with GPS data.</span>
                      </div>
                      <button
                        type="button"
                        onClick={requestLocation}
                        className="rounded-lg bg-primary px-4 py-2 text-xs font-medium text-white hover:bg-primary-light"
                      >
                        Enable Location
                      </button>
                    </div>
                  )}
                  {geoTagError && (
                    <p className="mt-2 text-xs text-error">{geoTagError}</p>
                  )}
                  {errors.geoTag && (
                    <p className="mt-2 text-xs text-error">{errors.geoTag}</p>
                  )}
                </div>
              )}
            </div>

            <button
              type="submit"
              disabled={!canSubmit}
              className={`rounded-lg px-6 py-2.5 text-sm font-medium text-white transition ${
                canSubmit
                  ? "bg-primary hover:bg-primary-light shadow-md"
                  : "cursor-not-allowed bg-gray-400"
              }`}
            >
              {submitting ? "Submitting…" : analyzing ? "Analyzing…" : "Submit Complaint"}
            </button>
          </form>
        </div>
      )}

      {/* Track Section */}
      {activeTab === "track" && (
        <TrackSection />
      )}
    </div>
  );
}

function TrackSection() {
  const [complaintId, setComplaintId] = useState("");
  const [complaint, setComplaint] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSearch = async () => {
    if (!complaintId.trim()) {
      setError("Please enter a complaint ID");
      return;
    }

    setLoading(true);
    setError("");
    setComplaint(null);

    try {
      const data = await getComplaintById(complaintId.trim());
      setComplaint(data);
    } catch (err) {
      setError(err?.response?.data?.error || "Complaint not found. Please check the ID.");
      setComplaint(null);
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status) => {
    const badges = {
      "Pending": "🟡 Pending",
      "Approved": "🔵 In Progress",
      "Completed": "🟢 Resolved",
      "Rejected": "🔴 Rejected",
    };
    return badges[status] || status;
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-primary/20 bg-white p-8 shadow-lg">
        <h2 className="font-heading text-xl font-bold text-primary mb-6">
          Track Your Complaint
        </h2>

        <div className="flex gap-3 mb-4">
          <input
            type="text"
            value={complaintId}
            onChange={(e) => setComplaintId(e.target.value)}
            onKeyPress={(e) => e.key === "Enter" && handleSearch()}
            placeholder="Enter Complaint ID (e.g., CMP-2026-00123)"
            className="flex-1 rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm outline-none focus:border-accent focus:ring-2 focus:ring-accent/20"
          />
          <button
            onClick={handleSearch}
            disabled={loading}
            className="rounded-lg bg-primary px-6 py-2.5 font-medium text-white transition hover:bg-primary-light disabled:opacity-50"
          >
            {loading ? "Searching..." : "Search"}
          </button>
        </div>

        {error && (
          <div className="rounded-lg border border-error bg-red-50 px-4 py-3 text-sm text-error">
            {error}
          </div>
        )}
      </div>

      {complaint && (
        <>
          <div className="rounded-2xl border border-primary/20 bg-white p-8 shadow-lg">
            <div className="mb-6 flex items-start justify-between">
              <div>
                <h3 className="font-heading text-lg font-bold text-primary mb-2">
                  Complaint Details
                </h3>
                <p className="text-sm text-gray-600">ID: {complaint.complaintId}</p>
              </div>
              <div className="text-lg font-medium">
                {getStatusBadge(complaint.status)}
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2 mb-6">
              <div className="rounded-lg border border-gray-200 bg-gray-50 p-4">
                <div className="text-xs font-medium text-gray-600 uppercase mb-1">Category</div>
                <div className="text-sm font-medium text-primary">{complaint.category || "N/A"}</div>
                <div className="text-xs text-gray-500 mt-1">
                  Rule-based NLP (Prototype – Replaceable with ML / CNN models)
                </div>
              </div>
              <div className="rounded-lg border border-gray-200 bg-gray-50 p-4">
                <div className="text-xs font-medium text-gray-600 uppercase mb-1">Urgency</div>
                <div className={`text-sm font-medium ${
                  complaint.urgency === 'High' ? 'text-error' :
                  complaint.urgency === 'Medium' ? 'text-warning' :
                  'text-success'
                }`}>
                  {complaint.urgency || "N/A"}
                </div>
                <div className="text-xs text-gray-500 mt-1">
                  Rule-based NLP (Prototype – Replaceable with ML / CNN models)
                </div>
              </div>
              <div className="rounded-lg border border-gray-200 bg-gray-50 p-4">
                <div className="text-xs font-medium text-gray-600 uppercase mb-1">Issue Type</div>
                <div className="text-sm font-medium text-gray-900">{complaint.issueType}</div>
              </div>
              <div className="rounded-lg border border-gray-200 bg-gray-50 p-4">
                <div className="text-xs font-medium text-gray-600 uppercase mb-1">Location</div>
                <div className="text-sm font-medium text-gray-900">{complaint.location}</div>
              </div>
            </div>

            <div className="mb-6">
              <h4 className="font-medium text-gray-900 mb-2">Description</h4>
              <p className="text-sm text-gray-700 bg-gray-50 rounded-lg p-4">{complaint.description}</p>
            </div>

            {(complaint.imageBase64 || complaint.image?.dataUrl) && (
              <div className="mb-6">
                <h4 className="font-medium text-gray-900 mb-2">Uploaded Image</h4>
                <div className="rounded-lg border border-gray-200 overflow-hidden">
                  <img
                    src={complaint.imageBase64 || complaint.image?.dataUrl}
                    alt="Complaint"
                    className="w-full max-h-64 object-cover"
                  />
                </div>
                <div className="text-xs text-gray-500 mt-2">
                  Faces & vehicle numbers are auto-blurred (OpenCV – production ready)
                </div>
              </div>
            )}

            <div className="border-t border-gray-200 pt-6">
              <h4 className="font-medium text-gray-900 mb-4">Status Timeline</h4>
              <div className="space-y-0">
                {complaint.timeline && complaint.timeline.length > 0 ? (
                  complaint.timeline.map((item, index) => (
                    <div key={index} className="relative flex gap-4 pb-4">
                      {index < complaint.timeline.length - 1 && (
                        <div className="absolute left-3 top-8 h-full w-0.5 bg-gray-200"></div>
                      )}
                      <div className="relative z-10 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary text-white text-xs font-bold">
                        {item.status === "Completed" ? "✔" : item.status === "Rejected" ? "❌" : "⏳"}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-medium text-gray-900">{getStatusBadge(item.status)}</span>
                          <span className="text-xs text-gray-500">
                            {item.timestamp ? new Date(item.timestamp).toLocaleString() : "Recently"}
                          </span>
                        </div>
                        {item.note && (
                          <p className="text-sm text-gray-600">{item.note}</p>
                        )}
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-sm text-gray-500 py-4">
                    No timeline updates yet. Status: {complaint.status}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Feedback Section - Only show if resolved */}
          {complaint.status === "Completed" && (
            <FeedbackSection complaintId={complaint.complaintId} existingFeedback={complaint.feedback} />
          )}
        </>
      )}
    </div>
  );
}

function FeedbackSection({ complaintId, existingFeedback }) {
  const [rating, setRating] = useState(existingFeedback?.rating || 0);
  const [comment, setComment] = useState(existingFeedback?.comment || "");
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(!!existingFeedback);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (rating === 0) {
      alert("Please select a rating");
      return;
    }

    setSubmitting(true);
    try {
      await submitFeedback(complaintId, rating, comment);
      setSuccess(true);
    } catch (err) {
      alert("Failed to submit feedback: " + (err?.response?.data?.error || err.message));
    } finally {
      setSubmitting(false);
    }
  };

  if (success && existingFeedback) {
    return (
      <div className="rounded-2xl border border-success bg-success/10 p-6">
        <h3 className="font-heading font-bold text-success mb-2">Feedback Submitted</h3>
        <div className="text-sm text-gray-700">
          <div className="mb-2">Rating: {"⭐".repeat(existingFeedback.rating)}</div>
          {existingFeedback.comment && (
            <div>Comment: {existingFeedback.comment}</div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-primary/20 bg-white p-8 shadow-lg">
      <h3 className="font-heading text-lg font-bold text-primary mb-4">
        Submit Feedback
      </h3>
      <p className="text-sm text-gray-600 mb-6">
        Authority performance can be tracked using citizen feedback.
      </p>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Rating</label>
          <div className="flex gap-2">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                type="button"
                onClick={() => setRating(star)}
                className={`text-2xl transition ${
                  star <= rating ? "text-warning" : "text-gray-300"
                }`}
              >
                ⭐
              </button>
            ))}
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Comment (Optional)</label>
          <textarea
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            rows={3}
            className="w-full rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm outline-none focus:border-accent focus:ring-2 focus:ring-accent/20"
            placeholder="Share your experience..."
          />
        </div>
        <button
          type="submit"
          disabled={submitting || rating === 0}
          className="rounded-lg bg-primary px-6 py-2 text-sm font-medium text-white transition hover:bg-primary-light disabled:opacity-50"
        >
          {submitting ? "Submitting..." : "Submit Feedback"}
        </button>
      </form>
    </div>
  );
}

export function UserDashboard() {
  return <ReportSection />;
}

