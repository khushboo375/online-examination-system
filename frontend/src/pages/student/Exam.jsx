import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "../../api/axios";
import Layout from "../../components/Layout";

export default function TakeExam() {
  const { examId } = useParams();
  const navigate = useNavigate();
  const [exam, setExam] = useState(null);
  const [answers, setAnswers] = useState({}); // questionId -> "A"|"B"|"C"|"D"
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .get(`/exams/${examId}`)
      .then((res) => setExam(res.data.data))
      .catch(() => setError("Could not load this exam."))
      .finally(() => setLoading(false));
  }, [examId]);

  const selectAnswer = (questionId, option) => {
    setAnswers((prev) => ({ ...prev, [questionId]: option }));
  };

  const handleSubmit = async () => {
    setError("");
    setSubmitting(true);
    try {
      // The client only ever sends the student's selected answers.
      // The score is always calculated server-side from the stored
      // correct answers - this app never sends or trusts a client score.
      const payload = {
        answers: Object.entries(answers).map(([questionId, selectedOption]) => ({
          questionId: parseInt(questionId, 10),
          selectedOption,
        })),
      };
      const res = await api.post(`/exams/${examId}/submit`, payload);
      navigate(`/student/result/${res.data.data.id}`);
    } catch (err) {
      setError(err.response?.data?.message || "Could not submit exam.");
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <Layout>
        <div className="loading-text">Loading exam...</div>
      </Layout>
    );
  }

  if (error && !exam) {
    return (
      <Layout>
        <div className="alert alert-error">{error}</div>
      </Layout>
    );
  }

  const answeredCount = Object.keys(answers).length;

  return (
    <Layout>
      <div className="topline">
        <div>
          <div className="eyebrow">Exam</div>
          <h1>{exam.title}</h1>
        </div>
        <div className="mono" style={{ color: "var(--muted)" }}>
          {answeredCount}/{exam.questions.length} answered
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="card">
        {exam.questions.map((q, idx) => (
          <div className="question-block" key={q.id}>
            <strong>
              {idx + 1}. {q.questionText}
            </strong>
            {["A", "B", "C", "D"].map((opt) => (
              <label
                key={opt}
                className={"option-row" + (answers[q.id] === opt ? " selected" : "")}
              >
                <input
                  type="radio"
                  name={`q-${q.id}`}
                  checked={answers[q.id] === opt}
                  onChange={() => selectAnswer(q.id, opt)}
                />
                <span>{q[`option${opt}`]}</span>
              </label>
            ))}
          </div>
        ))}
      </div>

      <div style={{ marginTop: 18 }}>
        <button className="btn btn-primary" onClick={handleSubmit} disabled={submitting}>
          {submitting ? "Submitting..." : "Submit exam"}
        </button>
      </div>
    </Layout>
  );
}
