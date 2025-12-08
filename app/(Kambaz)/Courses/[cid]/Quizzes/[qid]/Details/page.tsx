"use client";

import Link from "next/link";
import { useParams, redirect } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";

import type { RootState } from "../../../../../../store";
import {
    setQuizzes,
    setQuestionsForQuiz,
    type Quiz,
    type Question,
} from "../../reducer";
import * as client from "../../../../client";
import GreenCheckmark from "../../../Modules/GreenCheckmark";

function formatDateTime(value?: string) {
    if (!value) return "No due date";
    const d = new Date(value);
    if (Number.isNaN(d.getTime())) return "No due date";
    return d.toLocaleString();
}

function formatYesNo(value?: boolean) {
    return value ? "Yes" : "No";
}

export default function QuizDetailsPage() {
    const { cid, qid } = useParams() as { cid: string; qid: string };
    const dispatch = useDispatch();

    const currentUser = useSelector(
        (s: RootState) => s.account.currentUser,
    ) as { role?: string } | null;

    const canManage =
        !!currentUser &&
        (currentUser.role === "FACULTY" ||
            currentUser.role === "TA" ||
            currentUser.role === "ADMIN");

    const isStudentView = !canManage;

    // ----- QUIZ + QUESTIONS FROM REDUX -----
    const quizzes = useSelector((s: RootState) => s.quizzes.quizzes) as Quiz[];
    const quiz = quizzes.find((q) => q._id === qid && q.course === cid);

    const questionsByQuiz = useSelector(
        (s: RootState) => s.quizzes.questionsByQuiz,
    ) as Record<string, Question[]>;
    const questions = questionsByQuiz[qid] ?? [];

    const [loadedQuiz, setLoadedQuiz] = useState(false);
    const [loadedQuestions, setLoadedQuestions] = useState(false);

    // Load quiz metadata if not already in store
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
                console.error("Failed to load quiz for details page", err);
            } finally {
                setLoadedQuiz(true);
            }
        };

        ensureQuizLoaded();
    }, [cid, quiz, dispatch]);

    // Load questions for this quiz
    useEffect(() => {
        const ensureQuestionsLoaded = async () => {
            try {
                const data = await client.findQuestionsForQuiz(qid);
                dispatch(setQuestionsForQuiz({ quizId: qid, questions: data }));
            } catch (err) {
                console.error("Failed to load questions for quiz details", err);
            } finally {
                setLoadedQuestions(true);
            }
        };

        ensureQuestionsLoaded();
    }, [qid, dispatch]);

    const isLoaded = loadedQuiz && loadedQuestions;

    // Total points = sum of question points
    const totalPoints = useMemo(
        () => questions.reduce((sum, q) => sum + (q.points || 0), 0),
        [questions],
    );

    // Block students from unpublished quizzes (spec requirement)
    useEffect(() => {
        if (!isLoaded) return;
        if (isStudentView && quiz && !quiz.published) {
            redirect(`/Courses/${cid}/Quizzes`);
        }
    }, [isLoaded, isStudentView, quiz, cid]);

    // ----- RENDER STATES -----

    if (!isLoaded) {
        return (
            <div
                id="wd-quiz-details"
                className="p-3"
                style={{ maxWidth: 900, margin: "0 auto" }}
            >
                <div className="text-muted">Loading quiz details…</div>
            </div>
        );
    }

    if (!quiz) {
        return (
            <div
                id="wd-quiz-details"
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

    // ----- COMMON HEADER (Canvas-ish) -----
    const header = (
        <div className="d-flex justify-content-between align-items-start mb-3">
            <div>
                <h3 className="mb-1">{quiz.title}</h3>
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
                        {quiz.quizType ?? "Graded Quiz"} &nbsp;•&nbsp; {totalPoints} pts
                    </span>
                </div>
            </div>

            {canManage && (
                <div className="d-flex gap-2">
                    <Link
                        href={`/Courses/${cid}/Quizzes/${qid}/Preview`}
                        className="btn btn-light border"
                    >
                        Preview
                    </Link>
                    <Link
                        href={`/Courses/${cid}/Quizzes/${qid}`}
                        className="btn btn-danger"
                    >
                        Edit
                    </Link>
                </div>
            )}
        </div>
    );

    // ========== FACULTY / TA / ADMIN VIEW ==========
    if (canManage) {
        return (
            <div
                id="wd-quiz-details"
                className="p-3"
                style={{ maxWidth: 900, margin: "0 auto" }}
            >
                {header}
                <hr />

                {/* Description */}
                {quiz.description && (
                    <div className="mb-4">
                        <h6 className="mb-2">Instructions</h6>
                        <div className="border rounded p-3 bg-white">
                            <p className="mb-0" style={{ whiteSpace: "pre-wrap" }}>
                                {quiz.description}
                            </p>
                        </div>
                    </div>
                )}

                {/* Settings summary (matches PDF properties) */}
                <h5 className="mb-3">Quiz Settings</h5>
                <div className="row mb-4">
                    <div className="col-md-6">
                        <table className="table table-sm mb-3">
                            <tbody>
                                <tr>
                                    <th scope="row" className="w-50">
                                        Quiz Type
                                    </th>
                                    <td>{quiz.quizType ?? "Graded Quiz"}</td>
                                </tr>
                                <tr>
                                    <th scope="row">Points</th>
                                    <td>{totalPoints}</td>
                                </tr>
                                <tr>
                                    <th scope="row">Assignment Group</th>
                                    <td>{quiz.assignmentGroup ?? "QUIZZES"}</td>
                                </tr>
                                <tr>
                                    <th scope="row">Shuffle Answers</th>
                                    <td>{formatYesNo(quiz.shuffleAnswers)}</td>
                                </tr>
                                <tr>
                                    <th scope="row">Time Limit</th>
                                    <td>
                                        {quiz.timeLimitEnabled
                                            ? `${quiz.timeLimitMinutes ?? 20} Minutes`
                                            : "No time limit"}
                                    </td>
                                </tr>
                                <tr>
                                    <th scope="row">Multiple Attempts</th>
                                    <td>
                                        {quiz.multipleAttemptsEnabled
                                            ? `Yes (${quiz.multipleAttemptsCount ?? 1} attempts)`
                                            : "No"}
                                    </td>
                                </tr>
                            </tbody>
                        </table>
                    </div>

                    <div className="col-md-6">
                        <table className="table table-sm mb-3">
                            <tbody>
                                <tr>
                                    <th scope="row" className="w-50">
                                        Show Correct Answers
                                    </th>
                                    <td>{formatYesNo(quiz.showCorrectAnswers)}</td>
                                </tr>
                                <tr>
                                    <th scope="row">Access Code</th>
                                    <td>{quiz.accessCode || "None"}</td>
                                </tr>
                                <tr>
                                    <th scope="row">One Question at a Time</th>
                                    <td>{formatYesNo(quiz.oneQuestionAtATime)}</td>
                                </tr>
                                <tr>
                                    <th scope="row">Webcam Required</th>
                                    <td>{formatYesNo(quiz.webcamRequired)}</td>
                                </tr>
                                <tr>
                                    <th scope="row">Lock Questions After Answering</th>
                                    <td>{formatYesNo(quiz.lockQuestionsAfterAnswering)}</td>
                                </tr>
                                <tr>
                                    <th scope="row">Due</th>
                                    <td>{formatDateTime(quiz.due)}</td>
                                </tr>
                                <tr>
                                    <th scope="row">Available From</th>
                                    <td>
                                        {quiz.availableFrom
                                            ? formatDateTime(quiz.availableFrom)
                                            : "Not set"}
                                    </td>
                                </tr>
                                <tr>
                                    <th scope="row">Until</th>
                                    <td>
                                        {quiz.until ? formatDateTime(quiz.until) : "Not set"}
                                    </td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Questions summary */}
                <div className="mt-4">
                    <h5 className="mb-2">Questions</h5>
                    {questions.length === 0 ? (
                        <div className="alert alert-secondary mb-0">
                            No questions yet. Go to the{" "}
                            <strong>Questions</strong> tab to add some.
                        </div>
                    ) : (
                        <table className="table table-bordered mt-2 bg-white">
                            <thead className="table-light">
                                <tr>
                                    <th style={{ width: "60%" }}>Question</th>
                                    <th style={{ width: "20%" }}>Type</th>
                                    <th style={{ width: "20%" }} className="text-end">
                                        Points
                                    </th>
                                </tr>
                            </thead>
                            <tbody>
                                {questions.map((q, i) => (
                                    <tr key={q._id}>
                                        <td>{q.title || `Question ${i + 1}`}</td>
                                        <td>
                                            {q.type === "MULTIPLE_CHOICE"
                                                ? "Multiple Choice"
                                                : q.type === "TRUE_FALSE"
                                                    ? "True / False"
                                                    : "Fill in the Blank"}
                                        </td>
                                        <td className="text-end">{q.points ?? 0}</td>
                                    </tr>
                                ))}
                                <tr className="table-light fw-semibold">
                                    <td colSpan={2} className="text-end">
                                        Total Points
                                    </td>
                                    <td className="text-end">{totalPoints}</td>
                                </tr>
                            </tbody>
                        </table>
                    )}
                </div>
            </div>
        );
    }

    // ========== STUDENT VIEW ==========
    return (
        <div
            id="wd-quiz-details"
            className="p-3"
            style={{ maxWidth: 900, margin: "0 auto" }}
        >
            {header}
            <hr />

            {/* Simple summary as per spec (students) */}
            <div className="border rounded p-3 mb-4 bg-white">
                <h6 className="mb-3">Quiz Summary</h6>
                <div className="row">
                    <div className="col-md-6">
                        <ul className="mb-0">
                            <li>
                                <strong>Points:</strong> {totalPoints}
                            </li>
                            <li>
                                <strong>Questions:</strong> {questions.length}
                            </li>
                            <li>
                                <strong>Quiz Type:</strong> {quiz.quizType ?? "Graded Quiz"}
                            </li>
                        </ul>
                    </div>
                    <div className="col-md-6">
                        <ul className="mb-0">
                            <li>
                                <strong>Time Limit:</strong>{" "}
                                {quiz.timeLimitEnabled
                                    ? `${quiz.timeLimitMinutes ?? 20} Minutes`
                                    : "No time limit"}
                            </li>
                            <li>
                                <strong>Attempts:</strong>{" "}
                                {quiz.multipleAttemptsEnabled
                                    ? `${quiz.multipleAttemptsCount ?? 1} allowed`
                                    : "1 attempt"}
                            </li>
                            <li>
                                <strong>Due:</strong> {formatDateTime(quiz.due)}
                            </li>
                        </ul>
                    </div>
                </div>
            </div>

            {/* Instructions */}
            {quiz.description && (
                <div className="mb-4">
                    <h6>Instructions</h6>
                    <div className="border rounded p-3 bg-white">
                        <p className="mb-0" style={{ whiteSpace: "pre-wrap" }}>
                            {quiz.description}
                        </p>
                    </div>
                </div>
            )}

            {/* Take Quiz button (real screen in STEP 5) */}
            <div className="d-flex justify-content-start gap-2">
                <Link
                    href={`/Courses/${cid}/Quizzes/${qid}/Take`}
                    className="btn btn-danger"
                >
                    Take the Quiz
                </Link>
                <Link
                    href={`/Courses/${cid}/Quizzes`}
                    className="btn btn-outline-secondary"
                >
                    Cancel
                </Link>
            </div>
        </div>
    );
}
