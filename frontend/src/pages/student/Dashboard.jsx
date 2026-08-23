import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../../api/axios";
import Layout from "../../components/Layout";

export default function StudentDashboard() {
  const [exams, setExams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .get("/exams")
      .then((res) => setExams(res.data.data))
      .catch(() => setError("Could not load exams."))
      .finally(() => setLoading(false));
  }, []);

  return (
    <Layout>
      <div className="topline">
        <div>
          <div className="eyebrow">Student</div>
          <h1>Available exams</h1>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {loading && <div className="loading-text">Loading exams...</div>}

      {!loading && exams.length === 0 && (
        <div className="empty-state">No exams are available right now.</div>
      )}

      <div className="grid grid-2">
        {exams.map((exam) => (
          <div className="card" key={exam.id}>
            <h3>{exam.title}</h3>
            <p style={{ color: "var(--muted)", fontSize: 13.5, margin: "4px 0 12px" }}>
              {exam.questionCount} question{exam.questionCount === 1 ? "" : "s"}
            </p>

            {exam.myResult ? (
              <div className="alert alert-success" style={{ marginBottom: 12 }}>
                Last attempt: {exam.myResult.score}/{exam.myResult.totalMarks} (
                {exam.myResult.percentage}%)
              </div>
            ) : null}

            <div style={{ display: "flex", gap: 8 }}>
              <Link className="btn btn-primary" to={`/student/exam/${exam.id}`}>
                {exam.myResult ? "Retake exam" : "Start exam"}
              </Link>
              {exam.myResult && (
                <Link className="btn btn-secondary" to={`/student/result/${exam.myResult.id}`}>
                  View result
                </Link>
              )}
            </div>
          </div>
        ))}
      </div>
    </Layout>
  );
}
