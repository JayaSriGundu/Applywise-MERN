import { useEffect, useMemo, useState } from "react";

const STATUSES = ["Applied", "Interview", "Offer", "Rejected"];

function todayAsLocalDate() {
  const today = new Date();
  const offset = today.getTimezoneOffset() * 60_000;
  return new Date(today.getTime() - offset).toISOString().slice(0, 10);
}

const EMPTY_FORM = {
  company: "",
  role: "",
  location: "",
  jobUrl: "",
  status: "Applied",
  dateApplied: todayAsLocalDate(),
  notes: "",
};

async function request(path, options) {
  const response = await fetch(path, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  const data = response.status === 204 ? null : await response.json();

  if (!response.ok) {
    throw new Error(data?.error || "Something went wrong. Please try again.");
  }

  return data;
}

function formatDate(value) {
  return new Date(`${String(value).slice(0, 10)}T00:00:00`).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export default function App() {
  const [applications, setApplications] = useState([]);
  const [form, setForm] = useState(() => ({
    ...EMPTY_FORM,
    dateApplied: todayAsLocalDate(),
  }));
  const [editingId, setEditingId] = useState(null);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("All");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  async function loadApplications() {
    setLoading(true);
    setError("");
    try {
      setApplications(await request("/api/applications"));
    } catch (loadError) {
      setError(loadError.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadApplications();
  }, []);

  const visibleApplications = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    return applications.filter((application) => {
      const matchesStatus = filter === "All" || application.status === filter;
      const matchesQuery =
        !normalizedQuery ||
        [application.company, application.role, application.location]
          .join(" ")
          .toLowerCase()
          .includes(normalizedQuery);
      return matchesStatus && matchesQuery;
    });
  }, [applications, filter, query]);

  function updateField(event) {
    setForm({ ...form, [event.target.name]: event.target.value });
  }

  function resetForm() {
    setForm({ ...EMPTY_FORM, dateApplied: todayAsLocalDate() });
    setEditingId(null);
  }

  async function submitApplication(event) {
    event.preventDefault();
    setSaving(true);
    setError("");
    try {
      const saved = await request(
        editingId ? `/api/applications/${editingId}` : "/api/applications",
        {
          method: editingId ? "PUT" : "POST",
          body: JSON.stringify(form),
        },
      );
      setApplications((current) =>
        editingId
          ? current.map((application) =>
              application._id === editingId ? saved : application,
            )
          : [saved, ...current],
      );
      resetForm();
    } catch (saveError) {
      setError(saveError.message);
    } finally {
      setSaving(false);
    }
  }

  function editApplication(application) {
    setEditingId(application._id);
    setForm({
      company: application.company,
      role: application.role,
      location: application.location || "",
      jobUrl: application.jobUrl || "",
      status: application.status,
      dateApplied: application.dateApplied.slice(0, 10),
      notes: application.notes || "",
    });
    setError("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function deleteApplication(id) {
    if (!window.confirm("Delete this application? This cannot be undone.")) return;
    setError("");
    try {
      await request(`/api/applications/${id}`, { method: "DELETE" });
      setApplications((current) =>
        current.filter((application) => application._id !== id),
      );
      if (editingId === id) resetForm();
    } catch (deleteError) {
      setError(deleteError.message);
    }
  }

  const counts = STATUSES.reduce(
    (result, status) => ({
      ...result,
      [status]: applications.filter((application) => application.status === status).length,
    }),
    {},
  );

  return (
    <div className="app-shell">
      <header className="topbar">
        <a className="brand" href="/" aria-label="Applywise home">
          <span className="brand-mark">A</span>
          <span>applywise</span>
        </a>
        <span className="topbar-note">Your search, in one place</span>
      </header>

      <main className="page-content">
        <section className="hero">
          <div>
            <p className="eyebrow">JOB SEARCH WORKSPACE</p>
            <h1>Keep your next move <span>within reach.</span></h1>
            <p className="hero-copy">
              Track applications, follow-ups, and opportunities without losing your momentum.
            </p>
          </div>
          <div className="hero-badge" aria-hidden="true">
            <span>✦</span>
            <small>ONE STEP<br />CLOSER</small>
          </div>
        </section>

        <section className="stats-grid" aria-label="Application summary">
          <article className="stat-card stat-total">
            <span className="stat-label">Total applications</span>
            <strong>{applications.length}</strong>
            <span className="stat-detail">Your opportunities tracked</span>
          </article>
          {STATUSES.map((status) => (
            <article className="stat-card" key={status}>
              <span className="stat-label">{status}</span>
              <strong>{counts[status]}</strong>
              <span className="stat-detail">{status === "Interview" ? "Keep the conversation going" : "Applications in this stage"}</span>
            </article>
          ))}
        </section>

        <div className="workspace-grid">
          <section className="panel form-panel">
            <div className="panel-heading">
              <div>
                <p className="eyebrow">{editingId ? "UPDATE YOUR RECORD" : "ADD TO YOUR SEARCH"}</p>
                <h2>{editingId ? "Edit application" : "New application"}</h2>
              </div>
              <span className="heading-icon" aria-hidden="true">＋</span>
            </div>

            <form onSubmit={submitApplication}>
              <label>
                Company <span className="required">*</span>
                <input name="company" value={form.company} onChange={updateField} placeholder="e.g. Northstar Labs" required maxLength={100} />
              </label>
              <label>
                Job title <span className="required">*</span>
                <input name="role" value={form.role} onChange={updateField} placeholder="e.g. Product Designer" required maxLength={100} />
              </label>
              <div className="form-row">
                <label>
                  Location
                  <input name="location" value={form.location} onChange={updateField} placeholder="Remote / City" maxLength={100} />
                </label>
                <label>
                  Date applied <span className="required">*</span>
                  <input type="date" name="dateApplied" value={form.dateApplied} onChange={updateField} required />
                </label>
              </div>
              <div className="form-row">
                <label>
                  Status
                  <select name="status" value={form.status} onChange={updateField}>
                    {STATUSES.map((status) => <option key={status}>{status}</option>)}
                  </select>
                </label>
                <label>
                  Job listing URL
                  <input type="url" name="jobUrl" value={form.jobUrl} onChange={updateField} placeholder="https://" />
                </label>
              </div>
              <label>
                Notes
                <textarea name="notes" value={form.notes} onChange={updateField} placeholder="Recruiter, follow-up date, or anything to remember…" rows="3" maxLength={1000} />
              </label>
              {error && <p className="error-message" role="alert">{error}</p>}
              <div className="form-actions">
                {editingId && <button className="button button-quiet" type="button" onClick={resetForm}>Cancel</button>}
                <button className="button button-primary" type="submit" disabled={saving}>
                  {saving ? "Saving…" : editingId ? "Save changes" : "Add application"}
                  {!saving && <span aria-hidden="true">→</span>}
                </button>
              </div>
            </form>
          </section>

          <section className="panel list-panel">
            <div className="list-heading">
              <div>
                <p className="eyebrow">THE ROAD AHEAD</p>
                <h2>Your applications <span className="count-pill">{applications.length}</span></h2>
              </div>
              <div className="list-tools">
                <label className="search-box">
                  <span aria-hidden="true">⌕</span>
                  <input aria-label="Search applications" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search…" />
                </label>
                <select aria-label="Filter by status" className="filter-select" value={filter} onChange={(event) => setFilter(event.target.value)}>
                  <option>All</option>
                  {STATUSES.map((status) => <option key={status}>{status}</option>)}
                </select>
              </div>
            </div>

            {loading ? (
              <div className="empty-state"><span className="loader" />Loading your applications…</div>
            ) : visibleApplications.length === 0 ? (
              <div className="empty-state">
                <span className="empty-icon" aria-hidden="true">↗</span>
                <h3>{applications.length ? "No matches just yet" : "Your next chapter starts here"}</h3>
                <p>{applications.length ? "Try another search or status filter." : "Add an application to start building your job search story."}</p>
              </div>
            ) : (
              <div className="application-list">
                {visibleApplications.map((application) => (
                  <article className="application-card" key={application._id}>
                    <div className="company-avatar" aria-hidden="true">{application.company.slice(0, 1).toUpperCase()}</div>
                    <div className="application-main">
                      <div className="application-title-row">
                        <div>
                          <h3>{application.role}</h3>
                          <p className="company-name">{application.company}{application.location ? ` · ${application.location}` : ""}</p>
                        </div>
                        <span className={`status-badge status-${application.status.toLowerCase()}`}>{application.status}</span>
                      </div>
                      <div className="application-meta">
                        <span>Applied {formatDate(application.dateApplied)}</span>
                        {application.jobUrl && <a href={application.jobUrl} target="_blank" rel="noreferrer">View listing ↗</a>}
                      </div>
                      {application.notes && <p className="application-notes">{application.notes}</p>}
                      <div className="card-actions">
                        <button type="button" onClick={() => editApplication(application)}>Edit</button>
                        <button type="button" className="delete-action" onClick={() => deleteApplication(application._id)}>Delete</button>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        </div>
        <footer className="page-footer">Small steps add up. Keep going.</footer>
      </main>
    </div>
  );
}
