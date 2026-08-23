/**
 * Exam controller.
 *
 * Key security behaviors:
 *  - Students never receive `correctOption` when browsing/starting an exam.
 *  - Submission score is ALWAYS calculated server-side from the stored
 *    correct answers - a client-supplied "score" field is never trusted
 *    or even read.
 */
const prisma = require("../config/db");
const { asyncHandler, AppError } = require("../middleware/errorHandler");
const { recordAudit } = require("../utils/audit");
const { getClientIp } = require("../middleware/auth");
const logger = require("../utils/logger");

// GET /api/exams - list exams (question count only, no answers)
const listExams = asyncHandler(async (req, res) => {
  const exams = await prisma.exam.findMany({
    orderBy: { createdAt: "desc" },
    include: { _count: { select: { questions: true } } },
  });

  const data = exams.map((e) => ({
    id: e.id,
    title: e.title,
    description: e.description,
    questionCount: e._count.questions,
    createdAt: e.createdAt,
  }));

  // If the requester is a student, also attach their latest result for each exam.
  if (req.user.role === "STUDENT") {
    const results = await prisma.result.findMany({
      where: { userId: req.user.id },
      orderBy: { submittedAt: "desc" },
    });
    const latestByExam = new Map();
    for (const r of results) {
      if (!latestByExam.has(r.examId)) latestByExam.set(r.examId, r);
    }
    for (const exam of data) {
      const r = latestByExam.get(exam.id);
      exam.myResult = r
        ? {
            id: r.id,
            score: r.score,
            totalMarks: r.totalMarks,
            percentage: r.percentage,
            submittedAt: r.submittedAt,
          }
        : null;
    }
  }

  res.json({ success: true, data });
});

// GET /api/exams/:id - exam detail with questions
// Students get options WITHOUT correctOption. Admins get full detail.
const getExam = asyncHandler(async (req, res) => {
  const examId = parseInt(req.params.id, 10);
  const exam = await prisma.exam.findUnique({
    where: { id: examId },
    include: { questions: true },
  });

  if (!exam) {
    throw new AppError(404, "Exam not found.");
  }

  const isAdmin = req.user.role === "ADMIN";

  const questions = exam.questions.map((q) => {
    const base = {
      id: q.id,
      questionText: q.questionText,
      optionA: q.optionA,
      optionB: q.optionB,
      optionC: q.optionC,
      optionD: q.optionD,
      marks: q.marks,
    };
    // SECURITY: correctOption is only ever included for ADMIN requests.
    if (isAdmin) base.correctOption = q.correctOption;
    return base;
  });

  if (!isAdmin) {
    // Treat a student fetching the exam detail (i.e. opening the exam page)
    // as "starting" the exam for audit purposes.
    logger.info("Exam started", { userId: req.user.id, examId });
    await recordAudit({
      userId: req.user.id,
      action: "EXAM_STARTED",
      ipAddress: getClientIp(req),
      details: `Exam ${examId} opened`,
    });
  }

  res.json({
    success: true,
    data: {
      id: exam.id,
      title: exam.title,
      description: exam.description,
      createdAt: exam.createdAt,
      questions,
    },
  });
});

// POST /api/exams - admin only
const createExam = asyncHandler(async (req, res) => {
  const { title, description } = req.body;
  const exam = await prisma.exam.create({
    data: { title, description: description || null },
  });

  logger.info("Exam created", { adminId: req.user.id, examId: exam.id });
  await recordAudit({
    userId: req.user.id,
    action: "EXAM_CREATED",
    ipAddress: getClientIp(req),
    details: `Exam "${exam.title}" (id ${exam.id})`,
  });

  res.status(201).json({ success: true, data: exam });
});

// POST /api/exams/:examId/questions - admin only
const addQuestion = asyncHandler(async (req, res) => {
  const examId = parseInt(req.params.examId, 10);
  const exam = await prisma.exam.findUnique({ where: { id: examId } });
  if (!exam) throw new AppError(404, "Exam not found.");

  const { questionText, optionA, optionB, optionC, optionD, correctOption, marks } = req.body;

  const question = await prisma.question.create({
    data: {
      examId,
      questionText,
      optionA,
      optionB,
      optionC,
      optionD,
      correctOption,
      marks,
    },
  });

  logger.info("Question created", { adminId: req.user.id, examId, questionId: question.id });
  await recordAudit({
    userId: req.user.id,
    action: "QUESTION_CREATED",
    ipAddress: getClientIp(req),
    details: `Question added to exam ${examId}`,
  });

  res.status(201).json({ success: true, data: question });
});

// POST /api/exams/:examId/submit
// The backend is the ONLY source of truth for scoring. The client sends
// only { answers: [{ questionId, selectedOption }] }; any "score" field
// sent by the client is ignored entirely.
const submitExam = asyncHandler(async (req, res) => {
  const examId = parseInt(req.params.examId, 10);
  const { answers } = req.body; // client-provided answers only, never a score

  const exam = await prisma.exam.findUnique({
    where: { id: examId },
    include: { questions: true },
  });
  if (!exam) throw new AppError(404, "Exam not found.");
  if (exam.questions.length === 0) throw new AppError(400, "This exam has no questions.");

  const answerMap = new Map(answers.map((a) => [a.questionId, a.selectedOption]));

  let score = 0;
  let totalMarks = 0;
  for (const q of exam.questions) {
    totalMarks += q.marks;
    const selected = answerMap.get(q.id);
    if (selected && selected === q.correctOption) {
      score += q.marks;
    }
  }
  const percentage = totalMarks > 0 ? Math.round((score / totalMarks) * 10000) / 100 : 0;

  const result = await prisma.result.create({
    data: {
      userId: req.user.id,
      examId,
      score,
      totalMarks,
      percentage,
    },
  });

  logger.info("Exam submitted", { userId: req.user.id, examId, resultId: result.id });
  await recordAudit({
    userId: req.user.id,
    action: "EXAM_SUBMITTED",
    ipAddress: getClientIp(req),
    details: `Exam ${examId} submitted, resultId ${result.id}`,
  });

  res.status(201).json({ success: true, data: result });
});

module.exports = { listExams, getExam, createExam, addQuestion, submitExam };
