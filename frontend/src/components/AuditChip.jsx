const TONE = {
  LOGIN_SUCCESS: "ok",
  EXAM_CREATED: "ok",
  QUESTION_CREATED: "ok",
  EXAM_SUBMITTED: "ok",
  RESULT_ACCESSED: "ok",
  LOGIN_FAILED: "fail",
  FORBIDDEN_ACCESS: "fail",
  UNAUTHORIZED_ACCESS: "fail",
  LOGOUT: "warn",
  EXAM_STARTED: "warn",
};

export default function AuditChip({ action }) {
  const tone = TONE[action] || "warn";
  return <span className={`chip chip-${tone}`}>{action}</span>;
}
