import { useState, useEffect } from "react";
import { apiRequest } from "../api";

export default function MySightingsPage() {
  const [sightings, setSightings] = useState([]);
  const [date, setDate] = useState("");
  const [location, setLocation] = useState("");
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState(null);
  const [editNote, setEditNote] = useState("");

  async function loadSightings() {
    try {
      const data = await apiRequest("/sightings");
      setSightings(data.items);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadSightings();
  }, []);

  async function handleCreate(e) {
    e.preventDefault();
    setError("");
    try {
      await apiRequest("/sightings", {
        method: "POST",
        body: JSON.stringify({ date, location, note }),
      });
      setDate("");
      setLocation("");
      setNote("");
      loadSightings();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleDelete(id) {
    try {
      await apiRequest(`/sightings/${id}`, { method: "DELETE" });
      loadSightings();
    } catch (err) {
      setError(err.message);
    }
  }

  function startEdit(sighting) {
    setEditingId(sighting.id);
    setEditNote(sighting.note || "");
  }

  async function handleSaveEdit(id) {
    try {
      await apiRequest(`/sightings/${id}`, {
        method: "PATCH",
        body: JSON.stringify({ note: editNote }),
      });
      setEditingId(null);
      loadSightings();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <>
      <h1 className="page-title">My Sightings</h1>
      <p className="page-sub">Save the auroras you’ve seen and keep track of your sightings.</p>
      <div className="my-6 border-b border-line"></div>

      {error && <p className="mb-4 text-sm text-alert">{error}</p>}

      <form onSubmit={handleCreate} className="panel mb-6 space-y-3 p-5">
        <div className="flex flex-wrap gap-3">
          <div>
            <label className="field-label">Date</label>
            <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="field w-auto" required />
          </div>
          <div className="min-w-48 flex-1">
            <label className="field-label">Location</label>
            <input type="text" value={location} onChange={(e) => setLocation(e.target.value)} className="field" placeholder="e.g. Fairbanks, Alaska" required />
          </div>
        </div>
        <div>
          <label className="field-label">Note (optional)</label>
          <textarea value={note} onChange={(e) => setNote(e.target.value)} className="field" rows="2" />
        </div>
        <button type="submit" className="btn-primary">
          Log Sighting
        </button>
      </form>

      <div className="panel">
        {loading ? (
          <p className="p-5 text-sm text-slate-500">Loading…</p>
        ) : sightings.length === 0 ? (
          <p className="p-5 text-sm text-slate-500">No sightings logged yet.</p>
        ) : (
          sightings.map((s) => (
            <div key={s.id} className="flex items-start justify-between border-b border-line p-4 last:border-0">
              <div className="flex-1">
                <p className="text-sm font-medium text-slate-100">
                  {s.location} <span className="font-mono text-slate-500">— {s.date}</span>
                </p>
                {editingId === s.id ? (
                  <textarea
                    value={editNote}
                    onChange={(e) => setEditNote(e.target.value)}
                    className="field mt-1 text-xs"
                    rows="2"
                  />
                ) : (
                  s.note && <p className="mt-1 text-xs text-slate-400">{s.note}</p>
                )}
              </div>

              <div className="ml-3 flex gap-3">
                {editingId === s.id ? (
                  <>
                    <button onClick={() => handleSaveEdit(s.id)} className="text-sm text-ok hover:text-emerald-300">
                      Save
                    </button>
                    <button onClick={() => setEditingId(null)} className="btn-link">
                      Cancel
                    </button>
                  </>
                ) : (
                  <>
                    <button onClick={() => startEdit(s)} className="btn-link">
                      Edit
                    </button>
                    <button onClick={() => handleDelete(s.id)} className="text-sm text-alert hover:text-red-300">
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