"use client";

import { useEffect, useMemo, useState, type ReactNode } from "react";
import { useParams, redirect } from "next/navigation";
import { useDispatch, useSelector } from "react-redux";
import Link from "next/link";

import type { RootState } from "../../../../../../store";
import {
    setQuizzes,
    setQuestionsForQuiz,
    type Quiz,
    type Question,
} from "../../reducer";
import * as client from "../../../../client";
import GreenCheckmark from "../../../Modules/GreenCheckmark";

type Mode = "take" | "preview";

type AnswerState = {
    chosenChoiceIndex?: number;
    chosenBoolean?: boolean;
    textAnswer?: string;
};

type Props = {
    mode: Mode;
};

function formatDateTime(value?: string) {
    if (!value) return "No due date";
    const d = new Date(value);
    if (Number.isNaN(d.getTime())) return "No due date";
    return d.toLocaleString();
}

export default function QuizTakeView({ mode }: Props) {
    const { cid, qid } = useParams() as { cid: string; qid: string };
    const dispatch = useDispatch();

    const currentUser = useSelector(
        (s: RootState) => s.account.currentUser,
    ) as { _id?: string; role?: string } | null;

    const canManage =
        !!currentUser &&
        (currentUser.role === "FACULTY" ||
            currentUser.role === "TA" ||
            currentUser.role === "ADMIN");

    // Route protection
    useEffect(() => {
        if (mode === "take" && canManage) {
            // Faculty shouldn't "take" the quiz; send to details
            redirect(`/Courses/${cid}/Quizzes/${qid}/Details`);
        }
        if (mode === "preview" && !canManage) {
            // Students shouldn't preview; send to details
            redirect(`/Courses/${cid}/Quizzes/${qid}/Details`);
        }
    }, [mode, canManage, cid, qid]);

    const quizzes = useSelector((s: RootState) => s.quizzes.quizzes) as Quiz[];
    const quiz = quizzes.find((q) => q._id === qid && q.course === cid);

    const questionsByQuiz = useSelector(
        (s: RootState) => s.quizzes.questionsByQuiz,
    ) as Record<string, Question[]>;
    const questions = questionsByQuiz[qid] ?? [];

    const [loadedQuiz, setLoadedQuiz] = useState(false);
    const [loadedQuestions, setLoadedQuestions] = useState(false);
    const [loadedAttempts, setLoadedAttempts] = useState(false);

    const [attempts, setAttempts] = useState<client.QuizAttempt[]>([]);
    const [answers, setAnswers] = useState<Record<string, AnswerState>>({});
    const [currentIndex, setCurrentIndex] = useState(0);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const [submittedAttempt, setSubmittedAttempt] =
        useState<client.QuizAttempt | null>(null);

    // For preview mode: we show a local "fake" attempt with the grading result,
    // but don't persist it in MongoDB.
    type LocalPreviewResult = {
        score: number;
        totalPoints: number;
        answers: {
            questionId: string;
            correct: boolean;
        }[];
    };
    const [previewResult, setPreviewResult] = useState<LocalPreviewResult | null>(
        null,
    );

    // Load quiz
    useEffect(() => {
        const ensureQuizLoaded = async () => {
            if (quiz) {
                setLoadedQuiz(true);
                return;
            }
            try {
                const data = await client.findQuizzesForCourse(cid);
                dispatch(setQuizzes(data));
            } catch (err) {
                console.error("Failed to load quiz for take/preview", err);
            } finally {
                setLoadedQuiz(true);
            }
        };
        ensureQuizLoaded();
    }, [cid, quiz, dispatch]);

    // Load questions
    useEffect(() => {
        const ensureQuestionsLoaded = async () => {
            try {
                const data = await client.findQuestionsForQuiz(qid);
                dispatch(setQuestionsForQuiz({ quizId: qid, questions: data }));
            } catch (err) {
                console.error("Failed to load questions for take/preview", err);
            } finally {
                setLoadedQuestions(true);
            }
        };
        ensureQuestionsLoaded();
    }, [qid, dispatch]);

    // Load attempts for student (only in take mode)
    useEffect(() => {
        const loadAttempts = async () => {
            if (mode !== "take") {
                setLoadedAttempts(true);
                return;
            }
            try {
                const data = await client.findQuizAttempts(qid, true);
                setAttempts(data);
            } catch (err) {
                console.error("Failed to load attempts", err);
            } finally {
                setLoadedAttempts(true);
            }
        };
        loadAttempts();
    }, [mode, qid]);

    const isLoaded = loadedQuiz && loadedQuestions && loadedAttempts;

    const allowedAttempts = useMemo(() => {
        if (!quiz) return 1;
        return quiz.multipleAttemptsEnabled
            ? quiz.multipleAttemptsCount ?? 1
            : 1;
    }, [quiz]);

    const attemptsUsed = attempts.length;
    const remainingAttempts = Math.max(0, allowedAttempts - attemptsUsed);
    const hasAttemptsLeft = remainingAttempts > 0;

    // If student somehow navigates directly while not logged in
    useEffect(() => {
        if (mode === "take" && !currentUser && isLoaded) {
            // no session user: send to Account or back to details
            redirect(`/Account`);
        }
    }, [mode, currentUser, isLoaded]);

    // If quiz not published and student tries to take it, send away
    useEffect(() => {
        if (!isLoaded || !quiz) return;
        if (mode === "take" && !canManage && !quiz.published) {
            redirect(`/Courses/${cid}/Quizzes/${qid}/Details`);
        }
    }, [mode, isLoaded, quiz, canManage, cid, qid]);

    // Helpers for answer updates
    const updateAnswer = (questionId: string, patch: AnswerState) => {
        setAnswers((prev) => ({
            ...prev,
            [questionId]: { ...prev[questionId], ...patch },
        }));
    };

    const totalPointsFromQuestions = useMemo(
        () => questions.reduce((sum, q) => sum + (q.points || 0), 0),
        [questions],
    );

    // Local grading logic (used for Preview mode)
    const gradeLocally = (): LocalPreviewResult => {
        let total = 0;
        let score = 0;
        const perQuestion: LocalPreviewResult["answers"] = [];

        questions.forEach((q) => {
            const maxPts = q.points || 0;
            total += maxPts;
            const a = answers[q._id] || {};
            let correct = false;

            if (q.type === "MULTIPLE_CHOICE") {
                if (
                    typeof a.chosenChoiceIndex === "number" &&
                    typeof q.correctChoiceIndex === "number"
                ) {
                    correct = a.chosenChoiceIndex === q.correctChoiceIndex;
                }
            } else if (q.type === "TRUE_FALSE") {
                if (typeof a.chosenBoolean === "boolean") {
                    correct = a.chosenBoolean === q.correctBoolean;
                }
            } else if (q.type === "FILL_IN_THE_BLANK") {
                const student = (a.textAnswer || "").trim().toLowerCase();
                const blanks = (q.blankAnswers || []).map((b) =>
                    (b || "").trim().toLowerCase(),
                );
                correct = blanks.some((b) => b && b === student);
            }

            if (correct) score += maxPts;
            perQuestion.push({ questionId: q._id, correct });
        });

        return { score, totalPoints: total, answers: perQuestion };
    };

    const handleSubmit = async () => {
        if (!quiz || questions.length === 0) return;
        setIsSubmitting(true);
        try {
            if (mode === "preview") {
                const result = gradeLocally();
                setPreviewResult(result);
                return;
            }

            // take mode -> real attempt persisted
            if (!currentUser || !currentUser._id) {
                alert("You must be signed in to take this quiz.");
                return;
            }
            if (!hasAttemptsLeft) {
                alert("You have no remaining attempts for this quiz.");
                return;
            }

            const answersPayload: client.QuizAnswerPayload[] = questions.map((q) => {
                const a = answers[q._id] || {};
                if (q.type === "MULTIPLE_CHOICE") {
                    return {
                        questionId: q._id,
                        chosenChoiceIndex:
                            typeof a.chosenChoiceIndex === "number"
                                ? a.chosenChoiceIndex
                                : null,
                    };
                }
                if (q.type === "TRUE_FALSE") {
                    return {
                        questionId: q._id,
                        chosenBoolean:
                            typeof a.chosenBoolean === "boolean"
                                ? a.chosenBoolean
                                : null,
                    };
                }
                // FILL_IN_THE_BLANK
                return {
                    questionId: q._id,
                    textAnswer: a.textAnswer ?? "",
                };
            });

            const attempt = await client.submitQuizAttempt(qid, {
                answers: answersPayload,
            });
            setSubmittedAttempt(attempt);

            // refresh attempts for this user (to enforce future limits)
            const fresh = await client.findQuizAttempts(qid, true);
            setAttempts(fresh);
        } catch (err) {
            console.error("Failed to submit quiz attempt", err);
            alert("Unable to submit quiz. Please try again.");
        } finally {
            setIsSubmitting(false);
        }
    };

    // Question rendering
    const renderQuestion = (q: Question, index: number) => {
        const a = answers[q._id] || {};

        const answerFeedback = (() => {
            if (submittedAttempt) {
                const found = submittedAttempt.answers.find(
                    (ans) => ans.questionId === q._id,
                );
                if (!found) return null;
                return (
                    <div className="mt-2 small">
                        {found.correct ? (
                            <span className="text-success fw-semibold">Correct</span>
                        ) : (
                            <span className="text-danger fw-semibold">Incorrect</span>
                        )}{" "}
                        – {found.pointsAwarded} / {q.points ?? 0} pts
                    </div>
                );
            }
            if (previewResult) {
                const found = previewResult.answers.find(
                    (ans) => ans.questionId === q._id,
                );
                if (!found) return null;
                return (
                    <div className="mt-2 small">
                        {found.correct ? (
                            <span className="text-success fw-semibold">Correct (preview)</span>
                        ) : (
                            <span className="text-danger fw-semibold">Incorrect (preview)</span>
                        )}
                    </div>
                );
            }
            return null;
        })();

        return (
            <div key={q._id} className="border rounded p-3 mb-3 bg-white">
                <div className="d-flex justify-content-between align-items-start mb-2">
                    <div className="fw-semibold">
                        Question {index + 1}: {q.title}
                    </div>
                    <div className="text-muted small">{q.points ?? 0} pts</div>
                </div>

                {q.text && (
                    <div
                        className="mb-3"
                        dangerouslySetInnerHTML={{ __html: q.text }}
                    />
                )}

                {/* Answer controls */}
                {q.type === "MULTIPLE_CHOICE" && (
                    <div>
                        {(q.choices || []).map((choice, i) => (
                            <div className="form-check mb-1" key={i}>
                                <input
                                    className="form-check-input"
                                    type="radio"
                                    name={`q-${q._id}`}
                                    id={`q-${q._id}-choice-${i}`}
                                    checked={a.chosenChoiceIndex === i}
                                    disabled={!!submittedAttempt || !!previewResult}
                                    onChange={() =>
                                        updateAnswer(q._id, { chosenChoiceIndex: i })
                                    }
                                />
                                <label
                                    className="form-check-label"
                                    htmlFor={`q-${q._id}-choice-${i}`}
                                >
                                    {choice}
                                </label>
                            </div>
                        ))}
                    </div>
                )}

                {q.type === "TRUE_FALSE" && (
                    <div>
                        <div className="form-check">
                            <input
                                className="form-check-input"
                                type="radio"
                                name={`q-${q._id}`}
                                id={`q-${q._id}-true`}
                                checked={a.chosenBoolean === true}
                                disabled={!!submittedAttempt || !!previewResult}
                                onChange={() => updateAnswer(q._id, { chosenBoolean: true })}
                            />
                            <label
                                className="form-check-label"
                                htmlFor={`q-${q._id}-true`}
                            >
                                True
                            </label>
                        </div>
                        <div className="form-check">
                            <input
                                className="form-check-input"
                                type="radio"
                                name={`q-${q._id}`}
                                id={`q-${q._id}-false`}
                                checked={a.chosenBoolean === false}
                                disabled={!!submittedAttempt || !!previewResult}
                                onChange={() => updateAnswer(q._id, { chosenBoolean: false })}
                            />
                            <label
                                className="form-check-label"
                                htmlFor={`q-${q._id}-false`}
                            >
                                False
                            </label>
                        </div>
                    </div>
                )}

                {q.type === "FILL_IN_THE_BLANK" && (
                    <div>
                        <input
                            type="text"
                            className="form-control"
                            placeholder="Type your answer"
                            value={a.textAnswer ?? ""}
                            disabled={!!submittedAttempt || !!previewResult}
                            onChange={(e) =>
                                updateAnswer(q._id, { textAnswer: e.target.value })
                            }
                        />
                    </div>
                )}

                {answerFeedback}
            </div>
        );
    };

    if (!isLoaded) {
        return (
            <div
                id="wd-quiz-take"
                className="p-3"
                style={{ maxWidth: 900, margin: "0 auto" }}
            >
                <div className="text-muted">Loading quiz…</div>
            </div>
        );
    }

    if (!quiz) {
        return (
            <div
                id="wd-quiz-take"
                className="p-3"
                style={{ maxWidth: 900, margin: "0 auto" }}
            >
                <div className="alert alert-danger">Quiz not found.</div>
                <Link href={`/Courses/${cid}/Quizzes`} className="btn btn-secondary">
                    Back to Quizzes
                </Link>
            </div>
        );
    }

    const header = (
        <div className="d-flex justify-content-between align-items-start mb-3">
            <div>
                <h3 className="mb-1">
                    {quiz.title}{" "}
                    {mode === "preview" && (
                        <span className="badge bg-secondary ms-2">Preview</span>
                    )}
                </h3>
                <div className="d-flex align-items-center gap-2">
                    {quiz.published ? (
                        <>
                            <GreenCheckmark />
                            <span className="text-success fw-semibold">Published</span>
                        </>
                    ) : (
                        <>
                            <span
                                className="border rounded-circle d-inline-block"
                                style={{ width: 16, height: 16, borderColor: "red" }}
                                title="Not Published"
                            />
                            <span className="text-muted fw-semibold">Not Published</span>
                        </>
                    )}
                    <span className="text-muted small ms-2">
                        {quiz.quizType ?? "Graded Quiz"} &nbsp;•&nbsp;{" "}
                        {totalPointsFromQuestions} pts
                    </span>
                </div>
            </div>
            <div className="text-end small text-muted">
                <div>
                    <strong>Due:</strong> {formatDateTime(quiz.due)}
                </div>
                <div>
                    <strong>Time Limit:</strong>{" "}
                    {quiz.timeLimitEnabled
                        ? `${quiz.timeLimitMinutes ?? 20} Minutes`
                        : "No time limit"}
                </div>
                <div>
                    <strong>Attempts:</strong>{" "}
                    {quiz.multipleAttemptsEnabled
                        ? `${quiz.multipleAttemptsCount ?? 1} allowed`
                        : "1 attempt"}
                </div>
            </div>
        </div>
    );

    const quizBody = (() => {
        // When student has no attempts left
        if (mode === "take" && !hasAttemptsLeft && !submittedAttempt) {
            return (
                <div className="alert alert-warning">
                    You have used all {allowedAttempts} attempt
                    {allowedAttempts === 1 ? "" : "s"} for this quiz.
                </div>
            );
        }

        // Show results (take mode or preview mode)
        const hasResult = !!submittedAttempt || !!previewResult;
        const score = submittedAttempt?.score ?? previewResult?.score ?? 0;
        const totalPts =
            submittedAttempt?.totalPoints ?? previewResult?.totalPoints ?? 0;

        const percent =
            totalPts > 0 ? Math.round((score / totalPts) * 100) : undefined;

        if (hasResult) {
            return (
                <div className="mb-4">
                    <div className="alert alert-info">
                        <div>
                            <strong>Your Score:</strong> {score} / {totalPts} pts{" "}
                            {percent != null && <span>({percent}%)</span>}
                        </div>
                        {mode === "take" && (
                            <div className="mt-1">
                                {remainingAttempts > 0
                                    ? `You have ${remainingAttempts} attempt${remainingAttempts === 1 ? "" : "s"
                                    } remaining.`
                                    : "No remaining attempts."}
                            </div>
                        )}
                        {mode === "preview" && (
                            <div className="mt-1">
                                This is a preview only. No attempt has been recorded.
                            </div>
                        )}
                    </div>
                </div>
            );
        }

        return null;
    })();

    const showOneAtATime = !!quiz.oneQuestionAtATime;

    let questionContent: ReactNode = null;
    if (questions.length === 0) {
        questionContent = (
            <div className="alert alert-secondary">
                This quiz has no questions yet.
            </div>
        );
    } else if (showOneAtATime) {
        const q = questions[currentIndex];
        questionContent = (
            <>
                {renderQuestion(q, currentIndex)}
                <div className="d-flex justify-content-between">
                    <button
                        type="button"
                        className="btn btn-outline-secondary"
                        disabled={currentIndex === 0}
                        onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
                    >
                        Previous
                    </button>
                    <span className="align-self-center small text-muted">
                        Question {currentIndex + 1} of {questions.length}
                    </span>
                    <button
                        type="button"
                        className="btn btn-outline-secondary"
                        disabled={currentIndex === questions.length - 1}
                        onClick={() =>
                            setCurrentIndex((i) =>
                                Math.min(questions.length - 1, i + 1),
                            )
                        }
                    >
                        Next
                    </button>
                </div>
            </>
        );
    } else {
        questionContent = (
            <>
                {questions.map((q, index) => renderQuestion(q, index))}
            </>
        );
    }

    const hasResult = !!submittedAttempt || !!previewResult;

    return (
        <div
            id="wd-quiz-take"
            className="p-3"
            style={{ maxWidth: 900, margin: "0 auto" }}
        >
            {header}
            <hr />

            {quiz.description && (
                <div className="border rounded p-3 mb-3 bg-white">
                    <h6 className="mb-2">Instructions</h6>
                    <p className="mb-0" style={{ whiteSpace: "pre-wrap" }}>
                        {quiz.description}
                    </p>
                </div>
            )}

            {quizBody}

            {questionContent}

            <div className="d-flex justify-content-between align-items-center mt-4">
                <Link
                    href={`/Courses/${cid}/Quizzes/${qid}/Details`}
                    className="btn btn-outline-secondary"
                >
                    Back to Details
                </Link>
                {!hasResult && mode === "take" && hasAttemptsLeft && (
                    <button
                        type="button"
                        className="btn btn-danger"
                        onClick={handleSubmit}
                        disabled={isSubmitting}
                    >
                        Submit Quiz
                    </button>
                )}
                {!hasResult && mode === "preview" && (
                    <button
                        type="button"
                        className="btn btn-danger"
                        onClick={handleSubmit}
                        disabled={isSubmitting}
                    >
                        Submit Preview
                    </button>
                )}
            </div>
        </div>
    );
}
