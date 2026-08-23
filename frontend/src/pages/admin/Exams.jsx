import { useEffect, useState } from "react";
import api from "../../api/axios";
import Layout from "../../components/Layout";

const emptyExamForm = { title: "", description: "" };
const emptyQuestionForm = {
  questionText: "",
  optionA: "",
  optionB: "",
  optionC: "",
  optionD: "",
  correctOption: "A",
  marks: 1,
};

export default function AdminExams() {
  const [exams, setExams] = useState([]);
  const [selectedExamId, setSelectedExamId] = useState(null);
  const [selectedExam, setSelectedExam] = useState(null);
  const [examForm, setExamForm] = useState(emptyExamForm);
  const [questionForm, setQuestionForm] = useState(emptyQuestionForm);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [busy, setBusy] = useState(false);

  const loadExams = () => {
    api.get("/exams").then((res) => setExams(res.data.data));
  };

  useEffect(loadExams, []);

  useEffect(() => {
    if (!selectedExamId) {
      setSelectedExam(null);
      return;
    }
    api.get(`/exams/${selectedExamId}`).then((res) => setSelectedExam(res.data.data));
  }, [selectedExamId]);

  const handleCreateExam = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setBusy(true);
    try {
      const res = await api.post("/exams", examForm);
      setExamForm(emptyExamForm);
      setSuccess(`Exam "${res.data.data.title}" created.`);
      loadExams();
      setSelectedExamId(res.data.data.id);
    } catch (err) {
      setError(err.response?.data?.message || "Could not create exam.");
    } finally {
      setBusy(false);
    }
  };

  const handleAddQuestion = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setBusy(true);
    try {
      await api.post(`/exams/${selectedExamId}/questions`, {
        ...questionForm,
        marks: Number(questionForm.marks),
      });
      setQuestionForm(emptyQuestionForm);
      setSuccess("Question added.");
      const res = await api.get(`/exams/${selectedExamId}`);
      setSelectedExam(res.data.data);
      loadExams();
    } catch (err) {
      setError(err.response?.data?.message || "Could not add question.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <Layout>
      <div className="topline">
        <div>
          <div className="eyebrow">Admin</div>
          <h1>Exams</h1>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      <div className="grid grid-2" style={{ alignItems: "start" }}>
        <div className="card">
          <h3>Create exam</h3>
          <form onSubmit={handleCreateExam}>
            <div className="field">
              <label htmlFor="title">Title</label>
              <input
                id="title"
                value={examForm.title}
                maxLength={200}
                onChange={(e) => setExamForm({ ...examForm, title: e.target.value })}
                required
              />
            </div>
            <div className="field">
              <label htmlFor="description">Description</label>
              <textarea
                id="description"
                rows={3}
                maxLength={2000}
                value={examForm.description}
                onChange={(e) => setExamForm({ ...examForm, description: e.target.value })}
              />
            </div>
            <button className="btn btn-primary" disabled={busy} type="submit">
              Create exam
            </button>
          </form>
        </div>

        <div className="card">
          <h3>Existing exams</h3>
          {exams.length === 0 && <div className="empty-state">No exams yet.</div>}
          <table>
            <tbody>
              {exams.map((e) => (
                <tr key={e.id}>
                  <td>
                    <strong>{e.title}</strong>
                    <div style={{ color: "var(--muted)", fontSize: 12 }}>
                      {e.questionCount} question{e.questionCount === 1 ? "" : "s"}
                    </div>
                  </td>
                  <td style={{ textAlign: "right" }}>
                    <button
                      className="btn btn-secondary btn-sm"
                      onClick={() => setSelectedExamId(e.id)}
                    >
                      Manage
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {selectedExam && (
        <div className="card" style={{ marginTop: 16 }}>
          <h3>Add question to "{selectedExam.title}"</h3>
          <form onSubmit={handleAddQuestion}>
            <div className="field">
              <label htmlFor="questionText">Question text</label>
              <textarea
                id="questionText"
                rows={2}
                maxLength={1000}
                value={questionForm.questionText}
                onChange={(e) => setQuestionForm({ ...questionForm, questionText: e.target.value })}
                required
              />
            </div>
            <div className="grid grid-2">
              {["A", "B", "C", "D"].map((opt) => (
                <div className="field" key={opt}>
                  <label htmlFor={`opt${opt}`}>Option {opt}</label>
                  <input
                    id={`opt${opt}`}
                    maxLength={500}
                    value={questionForm[`option${opt}`]}
                    onChange={(e) =>
                      setQuestionForm({ ...questionForm, [`option${opt}`]: e.target.value })
                    }
                    required
                  />
                </div>
              ))}
            </div>
            <div className="grid grid-2">
              <div className="field">
                <label htmlFor="correctOption">Correct option</label>
                <select
                  id="correctOption"
                  value={questionForm.correctOption}
                  onChange={(e) => setQuestionForm({ ...questionForm, correctOption: e.target.value })}
                >
                  <option value="A">A</option>
                  <option value="B">B</option>
                  <option value="C">C</option>
                  <option value="D">D</option>
                </select>
              </div>
              <div className="field">
                <label htmlFor="marks">Marks</label>
                <input
                  id="marks"
                  type="number"
                  min={1}
                  max={100}
                  value={questionForm.marks}
                  onChange={(e) => setQuestionForm({ ...questionForm, marks: e.target.value })}
                  required
                />
              </div>
            </div>
            <button className="btn btn-primary" disabled={busy} type="submit">
              Add question
            </button>
          </form>

          <h3 style={{ marginTop: 22 }}>Questions ({selectedExam.questions.length})</h3>
          {selectedExam.questions.map((q, idx) => (
            <div className="question-block" key={q.id}>
              <strong>
                {idx + 1}. {q.questionText}
              </strong>
              <div style={{ fontSize: 13, color: "var(--muted)", marginTop: 6 }}>
                A: {q.optionA} · B: {q.optionB} · C: {q.optionC} · D: {q.optionD}
              </div>
              <div style={{ fontSize: 12.5, marginTop: 4 }}>
                Correct: <span className="mono">{q.correctOption}</span> · Marks: {q.marks}
              </div>
            </div>
          ))}
        </div>
      )}
    </Layout>
  );
}
