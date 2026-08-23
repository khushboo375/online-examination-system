import { useEffect, useState } from "react";
import api from "../../api/axios";
import Layout from "../../components/Layout";

export default function AdminResults() {
  const [results, setResults] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get("/results")
      .then((res) => setResults(res.data.data))
      .catch(() => setError("Could not load results."))
      .finally(() => setLoading(false));
  }, []);

  return (
    <Layout>
      <div className="topline">
        <div>
          <div className="eyebrow">Admin</div>
          <h1>Student results</h1>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {loading && <div className="loading-text">Loading results...</div>}

      {!loading && results.length === 0 && (
        <div className="empty-state">No results submitted yet.</div>
      )}

      {results.length > 0 && (
        <div className="card">
          <table>
            <thead>
              <tr>
                <th>Student</th>
                <th>Exam</th>
                <th>Score</th>
                <th>Percentage</th>
                <th>Submitted</th>
              </tr>
            </thead>
            <tbody>
              {results.map((r) => (
                <tr key={r.id}>
                  <td>
                    {r.user.name}
                    <div style={{ color: "var(--muted)", fontSize: 12 }}>{r.user.email}</div>
                  </td>
                  <td>{r.exam.title}</td>
                  <td>{r.score}/{r.totalMarks}</td>
                  <td>{r.percentage}%</td>
                  <td className="mono">{new Date(r.submittedAt).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Layout>
  );
}
