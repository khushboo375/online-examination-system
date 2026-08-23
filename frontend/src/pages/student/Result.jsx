import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import api from "../../api/axios";
import Layout from "../../components/Layout";

export default function StudentResult() {
  const { resultId } = useParams();
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get(`/results/${resultId}`)
      .then((res) => setResult(res.data.data))
      .catch((err) => {
        // If this resultId belongs to another student, the backend
        // returns 403 Forbidden - this is the IDOR / parameter
        // manipulation protection required by the assignment.
        if (err.response?.status === 403) {
          setError("You do not have permission to view this result.");
        } else if (err.response?.status === 404) {
          setError("Result not found.");
        } else {
          setError("Could not load this result.");
        }
      })
      .finally(() => setLoading(false));
  }, [resultId]);

  return (
    <Layout>
      <div className="topline">
        <div>
          <div className="eyebrow">Result</div>
          <h1>Exam result</h1>
        </div>
      </div>

      {loading && <div className="loading-text">Loading result...</div>}
      {error && <div className="alert alert-error">{error}</div>}

      {result && (
        <div className="card score-hero">
          <div className="eyebrow">{result.exam.title}</div>
          <div className="pct">{result.percentage}%</div>
          <p style={{ color: "var(--muted)", margin: "6px 0 0" }}>
            Score: {result.score} / {result.totalMarks}
          </p>
          <p style={{ color: "var(--muted)", fontSize: 13, marginTop: 10 }}>
            Submitted {new Date(result.submittedAt).toLocaleString()}
          </p>
        </div>
      )}
    </Layout>
  );
}
