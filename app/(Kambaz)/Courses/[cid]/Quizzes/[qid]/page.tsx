"use client";

import Link from "next/link";
import { useParams, redirect } from "next/navigation";
import { useEffect, useState } from "react";

import { useDispatch, useSelector } from "react-redux";

import type { RootState } from "../../../../store";
import QuizEditorTabs from "./Tabs";

import {
    addQuiz,
    updateQuiz,
    setQuizzes,
    type Quiz,
} from "../reducer";
import * as client from "../../../client";
import type { QuizPayload } from "../../../client";

const toInputDateTime = (iso?: string) =>
    iso ? new Date(iso).toISOString().slice(0, 16) : "";

export default function QuizEditor() {
    const { cid, qid } = useParams() as { cid: string; qid: string };
    const dispatch = useDispatch();

    const currentUser = useSelector(
        (s: RootState) => s.account.currentUser,
    ) as { role?: string } | null;

    const canEdit =
        !!currentUser &&
        (currentUser.role === "FACULTY" ||
            currentUser.role === "TA" ||
            currentUser.role === "ADMIN");

    const existing = useSelector((s: RootState) =>
        (s.quizzes.quizzes as Quiz[]).find(
            (q) => q._id === qid && q.course === cid,
        ),
    );

    const isNew = qid === "New";
    const [loaded, setLoaded] = useState(false);

    // Ensure quizzes for this course are loaded when editing
    useEffect(() => {
        const ensureQuizLoaded = async () => {
            if (isNew) {
                setLoaded(true);
                return;
            }
            if (existing) {
                setLoaded(true);
                return;
            }
            try {
                const data = await client.findQuizzesForCourse(cid);
                dispatch(setQuizzes(data));
            } catch (err) {
                console.error("Failed to load quizzes for editor", err);
            } finally {
                setLoaded(true);
            }
        };

        ensureQuizLoaded();
    }, [cid, isNew, existing, dispatch]);



    useEffect(() => {
        if (!canEdit) {
            redirect(`/Courses/${cid}/Quizzes`);
        }
    }, [canEdit, cid]);



    // ----- FORM STATE -----
    const [title, setTitle] = useState("New Quiz");
    const [description, setDescription] = useState("");
    const [points, setPoints] = useState<number>(0);

    const [quizType, setQuizType] = useState("Graded Quiz");
    const [assignmentGroup, setAssignmentGroup] = useState("QUIZZES");

    const [shuffleAnswers, setShuffleAnswers] = useState(true);

    const [timeLimitEnabled, setTimeLimitEnabled] = useState(true);
    const [timeLimitMinutes, setTimeLimitMinutes] = useState<number | null>(20);

    const [multipleAttemptsEnabled, setMultipleAttemptsEnabled] =
        useState(false);
    const [multipleAttemptsCount, setMultipleAttemptsCount] =
        useState<number | null>(1);

    const [showCorrectAnswers, setShowCorrectAnswers] = useState(false);

    const [accessCode, setAccessCode] = useState("");
    const [oneQuestionAtATime, setOneQuestionAtATime] = useState(true);
    const [webcamRequired, setWebcamRequired] = useState(false);
    const [lockQuestionsAfterAnswering, setLockQuestionsAfterAnswering] =
        useState(false);

    const [published, setPublished] = useState(false);

    const [due, setDue] = useState<string>(
        new Date().toISOString().slice(0, 16),
    );
    const [availableFrom, setAvailableFrom] = useState<string>("");
    const [until, setUntil] = useState<string>("");

    // Assign To (UI only, not persisted unless you want to)
    const [assignTo, setAssignTo] = useState<string[]>(["Everyone"]);
    const handleAssignToChange = (
        e: React.ChangeEvent<HTMLSelectElement>,
    ) => {
        setAssignTo(Array.from(e.target.selectedOptions, (o) => o.value));
    };

    // Populate when editing existing
    useEffect(() => {
        if (!isNew && existing) {
            setTitle(existing.title);
            setDescription(existing.description ?? "");
            setPoints(existing.points ?? 0);

            setQuizType(existing.quizType ?? "Graded Quiz");
            setAssignmentGroup(existing.assignmentGroup ?? "QUIZZES");

            setShuffleAnswers(
                existing.shuffleAnswers !== undefined
                    ? !!existing.shuffleAnswers
                    : true,
            );

            setTimeLimitEnabled(
                existing.timeLimitEnabled !== undefined
                    ? !!existing.timeLimitEnabled
                    : true,
            );
            setTimeLimitMinutes(
                existing.timeLimitMinutes !== undefined &&
                    existing.timeLimitMinutes !== null
                    ? existing.timeLimitMinutes
                    : 20,
            );

            setMultipleAttemptsEnabled(
                existing.multipleAttemptsEnabled !== undefined
                    ? !!existing.multipleAttemptsEnabled
                    : false,
            );
            setMultipleAttemptsCount(
                existing.multipleAttemptsCount !== undefined &&
                    existing.multipleAttemptsCount !== null
                    ? existing.multipleAttemptsCount
                    : 1,
            );

            setShowCorrectAnswers(!!existing.showCorrectAnswers);

            setAccessCode(existing.accessCode ?? "");
            setOneQuestionAtATime(
                existing.oneQuestionAtATime !== undefined
                    ? !!existing.oneQuestionAtATime
                    : true,
            );
            setWebcamRequired(!!existing.webcamRequired);
            setLockQuestionsAfterAnswering(
                !!existing.lockQuestionsAfterAnswering,
            );

            setPublished(!!existing.published);

            setDue(toInputDateTime(existing.due));
            setAvailableFrom(toInputDateTime(existing.availableFrom));
            setUntil(toInputDateTime(existing.until));
        }
    }, [isNew, existing]);

    const disabled = !canEdit;

    const onSave = async () => {
        if (!canEdit) return;

        // Clamp numeric values on save as an extra guard
        const safePoints = Math.max(0, points || 0);
        const safeTimeLimit =
            timeLimitEnabled && timeLimitMinutes != null
                ? Math.max(1, timeLimitMinutes)
                : 20;
        const safeAttempts =
            multipleAttemptsEnabled && multipleAttemptsCount != null
                ? Math.max(1, multipleAttemptsCount)
                : 1;

        const payload: QuizPayload = {
            course: cid,
            title,
            description,
            points: safePoints,

            quizType,
            assignmentGroup,
            shuffleAnswers,

            timeLimitEnabled,
            timeLimitMinutes: timeLimitEnabled ? safeTimeLimit : 20,

            multipleAttemptsEnabled,
            multipleAttemptsCount: safeAttempts,

            showCorrectAnswers,

            accessCode,
            oneQuestionAtATime,
            webcamRequired,
            lockQuestionsAfterAnswering,

            published,

            due: new Date(due).toISOString(),
            availableFrom: availableFrom
                ? new Date(availableFrom).toISOString()
                : "",
            until: until ? new Date(until).toISOString() : "",
            // if you want to persist assignTo, add: assignTo,
        };

        if (isNew) {
            const created = await client.createQuizForCourse(cid, payload);
            dispatch(addQuiz(created));
        } else if (existing) {
            const updatedToSend: QuizPayload & { _id: string } = {
                _id: existing._id,
                ...payload,
            };
            const updatedFromServer = await client.updateQuizOnServer(
                updatedToSend,
            );
            dispatch(updateQuiz(updatedFromServer));
        }

        redirect(`/Courses/${cid}/Quizzes`);
    };

    // ----- RENDER -----
    let content: React.ReactNode;
    if (!loaded) {
        content = <div className="text-muted">Loading quiz…</div>;
    } else if (!isNew && !existing) {
        content = <div className="text-muted">Quiz not found.</div>;
    } else {
        content = (
            <>
                {/* Quiz name */}
                <div className="row mb-3 align-items-start">
                    <div className="col-sm-3 text-sm-end">
                        <label htmlFor="wd-quiz-name" className="col-form-label">
                            Quiz Name
                        </label>
                    </div>
                    <div className="col-sm-9">
                        <input
                            id="wd-quiz-name"
                            className="form-control"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            disabled={disabled}
                        />
                    </div>
                </div>

                {/* Description */}
                <div className="row mb-3 align-items-start">
                    <div className="col-sm-3 text-sm-end">
                        <label
                            htmlFor="wd-quiz-description"
                            className="col-form-label"
                        >
                            Description
                        </label>
                    </div>
                    <div className="col-sm-9">
                        <textarea
                            id="wd-quiz-description"
                            className="form-control"
                            rows={4}
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            disabled={disabled}
                        />
                    </div>
                </div>

                {/* Quiz Type */}
                <div className="row mb-3 align-items-start">
                    <div className="col-sm-3 text-sm-end">
                        <label htmlFor="wd-quiz-type" className="col-form-label">
                            Quiz Type
                        </label>
                    </div>
                    <div className="col-sm-9">
                        <select
                            id="wd-quiz-type"
                            className="form-select"
                            value={quizType}
                            onChange={(e) => setQuizType(e.target.value)}
                            disabled={disabled}
                        >
                            <option>Graded Quiz</option>
                            <option>Practice Quiz</option>
                            <option>Graded Survey</option>
                            <option>Ungraded Survey</option>
                        </select>
                    </div>
                </div>

                {/* Assignment Group */}
                <div className="row mb-3 align-items-start">
                    <div className="col-sm-3 text-sm-end">
                        <label
                            htmlFor="wd-assignment-group"
                            className="col-form-label"
                        >
                            Assignment Group
                        </label>
                    </div>
                    <div className="col-sm-9">
                        <select
                            id="wd-assignment-group"
                            className="form-select"
                            value={assignmentGroup}
                            onChange={(e) =>
                                setAssignmentGroup(e.target.value)
                            }
                            disabled={disabled}
                        >
                            <option value="QUIZZES">QUIZZES</option>
                            <option value="ASSIGNMENTS">ASSIGNMENTS</option>
                            <option value="EXAMS">EXAMS</option>
                            <option value="PROJECT">PROJECT</option>
                        </select>
                    </div>
                </div>

                {/* Options: shuffle, time limit, attempts, correct answers, access code */}
                <div className="row mb-3 align-items-start">
                    <div className="col-sm-3 text-sm-end">
                        <span className="col-form-label">Options</span>
                    </div>
                    <div className="col-sm-9">
                        {/* Shuffle answers */}
                        <div className="form-check mb-2">
                            <input
                                id="wd-shuffle-answers"
                                type="checkbox"
                                className="form-check-input"
                                checked={shuffleAnswers}
                                onChange={(e) =>
                                    setShuffleAnswers(e.target.checked)
                                }
                                disabled={disabled}
                            />
                            <label
                                htmlFor="wd-shuffle-answers"
                                className="form-check-label"
                            >
                                Shuffle answers
                            </label>
                        </div>

                        {/* Time limit */}
                        <div className="d-flex align-items-center mb-2">
                            <div className="form-check me-2">
                                <input
                                    id="wd-time-limit-enabled"
                                    type="checkbox"
                                    className="form-check-input"
                                    checked={timeLimitEnabled}
                                    onChange={(e) =>
                                        setTimeLimitEnabled(e.target.checked)
                                    }
                                    disabled={disabled}
                                />
                                <label
                                    htmlFor="wd-time-limit-enabled"
                                    className="form-check-label"
                                >
                                    Time limit
                                </label>
                            </div>
                            <input
                                type="number"
                                min={1}
                                className="form-control"
                                style={{ width: 90 }}
                                value={timeLimitMinutes ?? ""}
                                onChange={(e) => {
                                    const v = e.target.value
                                        ? parseInt(e.target.value, 10)
                                        : NaN;
                                    setTimeLimitMinutes(
                                        Number.isNaN(v) ? null : Math.max(1, v),
                                    );
                                }}
                                disabled={disabled || !timeLimitEnabled}
                            />
                            <span className="ms-2">minutes</span>
                        </div>

                        {/* Multiple attempts */}
                        <div className="d-flex align-items-center mb-2">
                            <div className="form-check me-2">
                                <input
                                    id="wd-multiple-attempts-enabled"
                                    type="checkbox"
                                    className="form-check-input"
                                    checked={multipleAttemptsEnabled}
                                    onChange={(e) =>
                                        setMultipleAttemptsEnabled(e.target.checked)
                                    }
                                    disabled={disabled}
                                />
                                <label
                                    htmlFor="wd-multiple-attempts-enabled"
                                    className="form-check-label"
                                >
                                    Allow multiple attempts
                                </label>
                            </div>
                            <span className="me-2">Allowed attempts:</span>
                            <input
                                type="number"
                                min={1}
                                className="form-control"
                                style={{ width: 80 }}
                                value={multipleAttemptsCount ?? ""}
                                onChange={(e) => {
                                    const v = e.target.value
                                        ? parseInt(e.target.value, 10)
                                        : NaN;
                                    setMultipleAttemptsCount(
                                        Number.isNaN(v) ? null : Math.max(1, v),
                                    );
                                }}
                                disabled={disabled || !multipleAttemptsEnabled}
                            />
                        </div>

                        {/* Show correct answers */}
                        <div className="form-check mb-2">
                            <input
                                id="wd-show-correct-answers"
                                type="checkbox"
                                className="form-check-input"
                                checked={showCorrectAnswers}
                                onChange={(e) =>
                                    setShowCorrectAnswers(e.target.checked)
                                }
                                disabled={disabled}
                            />
                            <label
                                htmlFor="wd-show-correct-answers"
                                className="form-check-label"
                            >
                                Let students see the correct answers
                            </label>
                        </div>

                        {/* Access code + per-question options */}
                        <div className="mb-2">
                            <label
                                htmlFor="wd-access-code"
                                className="form-label"
                            >
                                Access code
                            </label>
                            <input
                                id="wd-access-code"
                                className="form-control"
                                value={accessCode}
                                onChange={(e) => setAccessCode(e.target.value)}
                                disabled={disabled}
                            />
                        </div>

                        <div className="form-check mb-1">
                            <input
                                id="wd-one-question-at-a-time"
                                type="checkbox"
                                className="form-check-input"
                                checked={oneQuestionAtATime}
                                onChange={(e) =>
                                    setOneQuestionAtATime(e.target.checked)
                                }
                                disabled={disabled}
                            />
                            <label
                                htmlFor="wd-one-question-at-a-time"
                                className="form-check-label"
                            >
                                One question at a time
                            </label>
                        </div>

                        <div className="form-check mb-1">
                            <input
                                id="wd-webcam-required"
                                type="checkbox"
                                className="form-check-input"
                                checked={webcamRequired}
                                onChange={(e) =>
                                    setWebcamRequired(e.target.checked)
                                }
                                disabled={disabled}
                            />
                            <label
                                htmlFor="wd-webcam-required"
                                className="form-check-label"
                            >
                                Webcam required
                            </label>
                        </div>

                        <div className="form-check mb-1">
                            <input
                                id="wd-lock-questions-after-answering"
                                type="checkbox"
                                className="form-check-input"
                                checked={lockQuestionsAfterAnswering}
                                onChange={(e) =>
                                    setLockQuestionsAfterAnswering(e.target.checked)
                                }
                                disabled={disabled}
                            />
                            <label
                                htmlFor="wd-lock-questions-after-answering"
                                className="form-check-label"
                            >
                                Lock questions after answering
                            </label>
                        </div>
                    </div>
                </div>

                {/* Points */}
                <div className="row mb-3 align-items-start">
                    <div className="col-sm-3 text-sm-end">
                        <label
                            htmlFor="wd-quiz-points"
                            className="col-form-label"
                        >
                            Points
                        </label>
                    </div>
                    <div className="col-sm-9">
                        <input
                            id="wd-quiz-points"
                            type="number"
                            min={0}
                            className="form-control"
                            value={points}
                            onChange={(e) => {
                                const v = e.target.value
                                    ? parseInt(e.target.value, 10)
                                    : 0;
                                setPoints(Math.max(0, v));
                            }}
                            disabled={disabled}
                        />
                    </div>
                </div>

                {/* Assign: Assign To + dates */}
                <div className="row mb-3 align-items-start">
                    <div className="col-sm-3 text-sm-end">
                        <span className="col-form-label">Assign</span>
                    </div>
                    <div className="col-sm-9">
                        <div className="border rounded p-3">
                            {/* Assign To */}
                            <div className="mb-3">
                                <label
                                    htmlFor="wd-quiz-assign-to"
                                    className="form-label"
                                >
                                    Assign to
                                </label>
                                <select
                                    id="wd-quiz-assign-to"
                                    className="form-select"
                                    multiple
                                    value={assignTo}
                                    onChange={handleAssignToChange}
                                    disabled={disabled}
                                >
                                    <option value="Everyone">Everyone</option>
                                    <option value="Section A">Section A</option>
                                    <option value="Section B">Section B</option>
                                    <option value="Section C">Section C</option>
                                </select>
                                <div className="mt-2">
                                    {assignTo.map((x) => (
                                        <span
                                            key={x}
                                            className="badge bg-light text-dark me-2"
                                        >
                                            {x}
                                        </span>
                                    ))}
                                </div>
                            </div>

                            {/* Dates */}
                            <div className="row g-3">
                                <div className="col-md-4">
                                    <label
                                        htmlFor="wd-quiz-due"
                                        className="form-label"
                                    >
                                        Due
                                    </label>
                                    <input
                                        id="wd-quiz-due"
                                        type="datetime-local"
                                        className="form-control"
                                        value={due}
                                        onChange={(e) => setDue(e.target.value)}
                                        disabled={disabled}
                                    />
                                </div>
                                <div className="col-md-4">
                                    <label
                                        htmlFor="wd-quiz-available-from"
                                        className="form-label"
                                    >
                                        Available from
                                    </label>
                                    <input
                                        id="wd-quiz-available-from"
                                        type="datetime-local"
                                        className="form-control"
                                        value={availableFrom}
                                        onChange={(e) =>
                                            setAvailableFrom(e.target.value)
                                        }
                                        disabled={disabled}
                                    />
                                </div>
                                <div className="col-md-4">
                                    <label
                                        htmlFor="wd-quiz-until"
                                        className="form-label"
                                    >
                                        Until
                                    </label>
                                    <input
                                        id="wd-quiz-until"
                                        type="datetime-local"
                                        className="form-control"
                                        value={until}
                                        onChange={(e) => setUntil(e.target.value)}
                                        disabled={disabled}
                                    />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Published */}
                <div className="row mb-3 align-items-start">
                    <div className="col-sm-3 text-sm-end">
                        <span className="col-form-label">Status</span>
                    </div>
                    <div className="col-sm-9 d-flex align-items-center gap-2">
                        <div className="form-check form-switch">
                            <input
                                id="wd-quiz-published"
                                className="form-check-input"
                                type="checkbox"
                                role="switch"
                                checked={published}
                                onChange={(e) => setPublished(e.target.checked)}
                                disabled={disabled}
                            />
                            <label
                                className="form-check-label"
                                htmlFor="wd-quiz-published"
                            >
                                {published ? "Published" : "Not Published"}
                            </label>
                        </div>
                    </div>
                </div>

                {/* Actions */}
                <div className="row mt-4">
                    <div className="col-sm-9 offset-sm-3 d-flex gap-2">
                        <Link
                            href={`/Courses/${cid}/Quizzes`}
                            className="btn btn-light"
                        >
                            Cancel
                        </Link>
                        {canEdit && (
                            <button onClick={onSave} className="btn btn-danger">
                                Save
                            </button>
                        )}
                    </div>
                </div>
            </>
        );
    }

    return (
        <div
            id="wd-quizzes-editor"
            className="p-3"
            style={{ maxWidth: 720, margin: "0 auto" }}
        >
            <QuizEditorTabs />
            {content}
        </div>
    );

}
