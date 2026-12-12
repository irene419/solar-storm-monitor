import { useState, useEffect } from "react";
import { apiRequest } from "../api";

export default function MyAlertsPage() {
  const [alerts, setAlerts] = useState([]);
  const [metric, setMetric] = useState("Kp Index");
  const [threshold, setThreshold] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState(null);
  const [editValue, setEditValue] = useState("");

  async function loadAlerts() {
    try {
      const data = await apiRequest("/alert-rules");
      setAlerts(data.items);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAlerts();
  }, []);

  async function handleCreate(e) {
    e.preventDefault();
    setError("");
    try {
      await apiRequest("/alert-rules", {
        method: "POST",
        body: JSON.stringify({ metric, threshold_value: parseFloat(threshold) }),
      });
      setThreshold("");
      loadAlerts();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleDelete(id) {
    try {
      await apiRequest(`/alert-rules/${id}`, { method: "DELETE" });
      loadAlerts();
    } catch (err) {
      setError(err.message);
    }
  }

  function startEdit(alert) {
    setEditingId(alert.id);
    setEditValue(alert.threshold_value);
  }

  async function handleSaveEdit(id) {
    try {
      await apiRequest(`/alert-rules/${id}`, {
        method: "PATCH",
        body: JSON.stringify({ threshold_value: parseFloat(editValue) }),
      });
      setEditingId(null);
      loadAlerts();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <>
      <h1 className="page-title">My Alerts</h1>
      <p className="page-sub">Get an alert when Kp reaches your set level.</p>
      <div className="my-6 border-b border-line"></div>

      {error && <p className="mb-4 text-sm text-alert">{error}</p>}

      <form onSubmit={handleCreate} className="panel mb-6 flex flex-wrap items-end gap-3 p-5">
        <div>
          <label className="field-label">Metric</label>
          <select value={metric} onChange={(e) => setMetric(e.target.value)} className="field w-auto">
            <option>Kp Index</option>
          </select>
        </div>
        <div>
          <label className="field-label">Threshold</label>
          <input
            type="number"
            step="0.1"
            value={threshold}
            onChange={(e) => setThreshold(e.target.value)}
            className="field w-32 font-mono"
            placeholder="e.g. 5"
            required
          />
        </div>
        <button type="submit" className="btn-primary">
          Add Alert
        </button>
      </form>

      <div className="panel">
        {loading ? (
          <p className="p-5 text-sm text-slate-500">Loading…</p>
        ) : alerts.length === 0 ? (
          <p className="p-5 text-sm text-slate-500">No alerts saved yet.</p>
        ) : (
          alerts.map((alert) => (
            <div key={alert.id} className="flex items-center justify-between border-b border-line p-4 last:border-0">
              {editingId === alert.id ? (
                <div className="flex items-center gap-2">
                  <span className="text-sm text-slate-300">
                    Notify me when <strong className="text-slate-100">{alert.metric}</strong> crosses
                  </span>
                  <input
                    type="number"
                    step="0.1"
                    value={editValue}
                    onChange={(e) => setEditValue(e.target.value)}
                    className="field w-20 font-mono"
                  />
                </div>
              ) : (
                <span className="text-sm text-slate-300">
                  Notify me when <strong className="text-slate-100">{alert.metric}</strong> crosses{" "}
                  <strong className="font-mono text-accent">{alert.threshold_value}</strong>
                </span>
              )}

              <div className="flex gap-3">
                {editingId === alert.id ? (
                  <>
                    <button onClick={() => handleSaveEdit(alert.id)} className="text-sm text-ok hover:text-emerald-300">
                      Save
                    </button>
                    <button onClick={() => setEditingId(null)} className="btn-link">
                      Cancel
                    </button>
                  </>
                ) : (
                  <>
                    <button onClick={() => startEdit(alert)} className="btn-link">
                      Edit
                    </button>
                    <button onClick={() => handleDelete(alert.id)} className="text-sm text-alert hover:text-red-300">
                      Delete
                    </button>
                  </>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </>
  );
}