import { useEffect, useState } from "react";
import api from "../../api/axios";
import Layout from "../../components/Layout";
import AuditChip from "../../components/AuditChip";

export default function AdminAuditLogs() {
  const [logs, setLogs] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get("/audit-logs?limit=200")
      .then((res) => setLogs(res.data.data))
      .catch(() => setError("Could not load audit logs."))
      .finally(() => setLoading(false));
  }, []);

  return (
    <Layout>
      <div className="topline">
        <div>
          <div className="eyebrow">Admin</div>
          <h1>Audit logs</h1>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {loading && <div className="loading-text">Loading audit logs...</div>}

      {!loading && logs.length === 0 && (
        <div className="empty-state">No audit events recorded yet.</div>
      )}

      {logs.length > 0 && (
        <div className="card">
          <table>
            <thead>
              <tr>
                <th>Timestamp</th>
                <th>User</th>
                <th>Action</th>
                <th>IP address</th>
                <th>Details</th>
              </tr>
            </thead>
            <tbody>
              {logs.map((l) => (
                <tr key={l.id}>
                  <td className="mono">{new Date(l.timestamp).toLocaleString()}</td>
                  <td>{l.user ? l.user.email : "—"}</td>
                  <td><AuditChip action={l.action} /></td>
                  <td className="mono">{l.ipAddress || "—"}</td>
                  <td style={{ color: "var(--muted)" }}>{l.details || "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Layout>
  );
}
