import { useEffect, useState } from "react";
import api from "../../api/axios";
import Layout from "../../components/Layout";
import AuditChip from "../../components/AuditChip";

export default function AdminDashboard() {
  const [summary, setSummary] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .get("/admin/dashboard")
      .then((res) => setSummary(res.data.data))
      .catch(() => setError("Could not load dashboard."));
  }, []);

  return (
    <Layout>
      <div className="topline">
        <div>
          <div className="eyebrow">Admin</div>
          <h1>Dashboard</h1>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {summary && (
        <>
          <div className="grid grid-stats">
            <div className="stat-card">
              <div className="value">{summary.examCount}</div>
              <div className="label">Exams</div>
            </div>
            <div className="stat-card">
              <div className="value">{summary.studentCount}</div>
              <div className="label">Students</div>
            </div>
            <div className="stat-card">
              <div className="value">{summary.resultCount}</div>
              <div className="label">Results submitted</div>
            </div>
          </div>

          <div className="card">
            <h3 style={{ marginBottom: 12 }}>Recent audit activity</h3>
            <table>
              <thead>
                <tr>
                  <th>Time</th>
                  <th>User</th>
                  <th>Action</th>
                  <th>IP</th>
                </tr>
              </thead>
              <tbody>
                {summary.recentAuditLogs.map((l) => (
                  <tr key={l.id}>
                    <td className="mono">{new Date(l.timestamp).toLocaleString()}</td>
                    <td>{l.user}</td>
                    <td><AuditChip action={l.action} /></td>
                    <td className="mono">{l.ipAddress || "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </Layout>
  );
}
