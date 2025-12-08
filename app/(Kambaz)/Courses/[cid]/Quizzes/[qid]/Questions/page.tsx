"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useParams, redirect } from "next/navigation";
import { useDispatch, useSelector } from "react-redux";

import type { RootState } from "../../../../../../store";
import {
    setQuizzes,
    setQuestionsForQuiz,
    addQuestionToQuiz,
    updateQuestionInQuiz,
    deleteQuestionFromQuiz,
    type Quiz,
    type Question,
    type QuestionType,
} from "../../reducer";
import * as client from "../../../../client";
import QuizEditorTabs from "../Tabs";

type QuestionDraft = {
    _id?: string;
    type: QuestionType;
    title: string;
    text: string;
    points: number;

    choices: string[];
    correctChoiceIndex: number;

    correctBoolean: boolean;

    blankAnswers: string[];
};

const emptyDraft = (): QuestionDraft => ({
    type: "MULTIPLE_CHOICE",
    title: "",
    text: "",
    points: 0,
    choices: ["", ""],
    correctChoiceIndex: 0,
    correctBoolean: true,
    blankAnswers: [""],
});

export default function QuizQuestionsEditorPage() {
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

    // redirect students to read-only details
    useEffect(() => {
        if (!canEdit) {
            redirect(`/Courses/${cid}/Quizzes/${qid}/Details`);
        }
    }, [canEdit, cid, qid]);

    const quizzes = useSelector((s: RootState) => s.quizzes.quizzes) as Quiz[];
    const quiz = quizzes.find((q) => q._id === qid && q.course === cid);

    const questionsByQuiz = useSelector(
        (s: RootState) => s.quizzes.questionsByQuiz,
    ) as Record<string, Question[]>;
    const questions = questionsByQuiz[qid] ?? [];

    const [loadedQuiz, setLoadedQuiz] = useState(false);
    const [loadedQuestions, setLoadedQuestions] = useState(false);

    const [draft, setDraft] = useState<QuestionDraft | null>(null);
    // WYSIWYG editor ref
    const editorRef = useRef<HTMLDivElement | null>(null);

    const applyFormat = (command: "bold" | "italic" | "underline") => {
        if (!draft || !editorRef.current) return;
        editorRef.current.focus();
        // use built-in formatting commands
        document.execCommand(command, false);
        // sync HTML back into draft
        const html = editorRef.current.innerHTML;
        setDraft({ ...draft, text: html });
    };

    const [isSaving, setIsSaving] = useState(false);

    // Ensure quiz metadata is loaded
    // Initialize editor content when starting to edit a question,
    // but don't keep resetting it while typing.
    useEffect(() => {
        if (!draft || !editorRef.current) return;
        editorRef.current.innerHTML = draft.text || "";
    }, [draft?._id, draft?.type]);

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
                console.error("Failed to load quizzes for questions editor", err);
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
                console.error("Failed to load questions for quiz", err);
            } finally {
                setLoadedQuestions(true);
            }
        };

        ensureQuestionsLoaded();
    }, [qid, dispatch]);

    const isLoaded = loadedQuiz && loadedQuestions;

    const orderedQuestions = useMemo(
        () => questions.slice().reverse(),
        [questions],
    );

    // ----- editor helpers -----

    const startNewQuestion = () => {
        setDraft(emptyDraft());
    };

    const startEditQuestion = (q: Question) => {
        setDraft({
            _id: q._id,
            type: q.type,
            title: q.title,
            text: q.text ?? "",
            points: q.points ?? 0,
            choices: q.choices && q.choices.length > 0 ? q.choices.slice() : ["", ""],
            correctChoiceIndex:
                q.correctChoiceIndex != null ? q.correctChoiceIndex : 0,
            correctBoolean:
                q.correctBoolean != null ? q.correctBoolean : true,
            blankAnswers:
                q.blankAnswers && q.blankAnswers.length > 0
                    ? q.blankAnswers.slice()
                    : [""],
        });
    };

    const cancelEditing = () => {
        setDraft(null);
    };

    const handleDeleteQuestion = async (question: Question) => {
        const ok = window.confirm("Delete this question?");
        if (!ok) return;

        try {
            await client.deleteQuestionOnServer(question._id);
            dispatch(
                deleteQuestionFromQuiz({
                    quizId: question.quiz,
                    questionId: question._id,
                }),
            );
        } catch (err) {
            console.error("Failed to delete question", err);
            alert("Unable to delete question. Please try again.");
        }
    };

    const saveDraft = async () => {
        if (!draft) return;
        setIsSaving(true);
        try {
            const payload: client.QuestionPayload = {
                _id: draft._id,
                quiz: qid,
                course: cid,
                type: draft.type,
                title: draft.title || "Untitled question",
                text: draft.text,
                points: Math.max(0, draft.points || 0),
            };

            if (draft.type === "MULTIPLE_CHOICE") {
                const trimmedChoices = draft.choices
                    .map((c) => c.trim())
                    .filter((c) => c !== "");
                if (trimmedChoices.length === 0) {
                    alert("Please add at least one choice.");
                    setIsSaving(false);
                    return;
                }
                const safeIndex = Math.min(
                    Math.max(0, draft.correctChoiceIndex),
                    trimmedChoices.length - 1,
                );
                payload.choices = trimmedChoices;
                payload.correctChoiceIndex = safeIndex;
            } else if (draft.type === "TRUE_FALSE") {
                payload.correctBoolean = !!draft.correctBoolean;
            } else if (draft.type === "FILL_IN_THE_BLANK") {
                const trimmedAnswers = draft.blankAnswers
                    .map((a) => a.trim())
                    .filter((a) => a !== "");
                if (trimmedAnswers.length === 0) {
                    alert("Please add at least one acceptable answer.");
                    setIsSaving(false);
                    return;
                }
                payload.blankAnswers = trimmedAnswers;
            }

            if (draft._id) {
                const updated = await client.updateQuestionOnServer(
                    payload as client.QuestionPayload & { _id: string },
                );
                dispatch(updateQuestionInQuiz(updated));
            } else {
                const created = await client.createQuestionForQuiz(qid, payload);
                dispatch(addQuestionToQuiz(created));
            }

            setDraft(null);
        } catch (err) {
            console.error("Failed to save question", err);
            alert("Unable to save question. Please try again.");
        } finally {
            setIsSaving(false);
        }
    };

    // ----- render answers editor -----

    const renderAnswersEditor = () => {
        if (!draft) return null;

        if (draft.type === "MULTIPLE_CHOICE") {
            const updateChoice = (index: number, value: string) => {
                const next = draft.choices.slice();
                next[index] = value;
                setDraft({ ...draft, choices: next });
            };

            const addChoice = () => {
                setDraft({ ...draft, choices: [...draft.choices, ""] });
            };

            const removeChoice = (index: number) => {
                const next = draft.choices.slice();
                next.splice(index, 1);
                if (next.length === 0) next.push("");
                let correctIndex = draft.correctChoiceIndex;
                if (index < correctIndex) correctIndex -= 1;
                if (correctIndex >= next.length) correctIndex = next.length - 1;
                setDraft({
                    ...draft,
                    choices: next,
                    correctChoiceIndex: correctIndex,
                });
            };

            return (
                <>
                    <h6 className="mt-3">Answers:</h6>
                    {draft.choices.map((c, i) => (
                        <div className="d-flex align-items-center mb-2" key={i}>
                            <div className="form-check me-2">
                                <input
                                    type="radio"
                                    className="form-check-input"
                                    name="mcq-correct"
                                    checked={draft.correctChoiceIndex === i}
                                    onChange={() =>
                                        setDraft({ ...draft, correctChoiceIndex: i })
                                    }
                                />
                            </div>
                            <input
                                className="form-control"
                                placeholder={`Possible Answer ${i + 1}`}
                                value={c}
                                onChange={(e) => updateChoice(i, e.target.value)}
                            />
                            <button
                                type="button"
                                className="btn btn-sm btn-outline-secondary ms-2"
                                onClick={() => removeChoice(i)}
                                title="Remove answer"
                            >
                                ✕
                            </button>
                        </div>
                    ))}
                    <button
                        type="button"
                        className="btn btn-link p-0 mt-1"
                        onClick={addChoice}
                    >
                        + Add Another Answer
                    </button>
                </>
            );
        }

        if (draft.type === "TRUE_FALSE") {
            return (
                <>
                    <h6 className="mt-3">Answers:</h6>
                    <div className="form-check">
                        <input
                            id="wd-question-true"
                            type="radio"
                            className="form-check-input"
                            name="tf-correct"
                            checked={draft.correctBoolean === true}
                            onChange={() =>
                                setDraft({ ...draft, correctBoolean: true })
                            }
                        />
                        <label htmlFor="wd-question-true" className="form-check-label">
                            True
                        </label>
                    </div>
                    <div className="form-check">
                        <input
                            id="wd-question-false"
                            type="radio"
                            className="form-check-input"
                            name="tf-correct"
                            checked={draft.correctBoolean === false}
                            onChange={() =>
                                setDraft({ ...draft, correctBoolean: false })
                            }
                        />
                        <label htmlFor="wd-question-false" className="form-check-label">
                            False
                        </label>
                    </div>
                </>
            );
        }

        // FILL_IN_THE_BLANK
        const updateBlank = (index: number, value: string) => {
            const next = draft.blankAnswers.slice();
            next[index] = value;
            setDraft({ ...draft, blankAnswers: next });
        };

        const addBlank = () => {
            setDraft({ ...draft, blankAnswers: [...draft.blankAnswers, ""] });
        };

        const removeBlank = (index: number) => {
            const next = draft.blankAnswers.slice();
            next.splice(index, 1);
            if (next.length === 0) next.push("");
            setDraft({ ...draft, blankAnswers: next });
        };

        return (
            <>
                <h6 className="mt-3">Answers:</h6>
                {draft.blankAnswers.map((a, i) => (
                    <div className="d-flex align-items-center mb-2" key={i}>
                        <input
                            className="form-control"
                            placeholder={`Possible Answer ${i + 1}`}
                            value={a}
                            onChange={(e) => updateBlank(i, e.target.value)}
                        />
                        <button
                            type="button"
                            className="btn btn-sm btn-outline-secondary ms-2"
                            onClick={() => removeBlank(i)}
                            title="Remove answer"
                        >
                            ✕
                        </button>
                    </div>
                ))}
                <button
                    type="button"
                    className="btn btn-link p-0 mt-1"
                    onClick={addBlank}
                >
                    + Add Another Answer
                </button>
            </>
        );
    };

    // ----- overall render -----

    let mainContent: React.ReactNode;
    if (!isLoaded) {
        mainContent = <div className="text-muted">Loading quiz…</div>;
    } else if (!quiz) {
        mainContent = <div className="text-muted">Quiz not found.</div>;
    } else {
        mainContent = (
            <>
                {/* Questions list */}
                <div className="d-flex justify-content-between align-items-center mb-3">
                    <h5 className="mb-0">Questions</h5>
                    <button
                        type="button"
                        className="btn btn-danger"
                        onClick={startNewQuestion}
                    >
                        + Add Question
                    </button>
                </div>

                {orderedQuestions.length === 0 && (
                    <div className="alert alert-secondary">
                        No questions yet. Click <strong>&quot;Add Question&quot;</strong> to
                        create the first question.
                    </div>
                )}

                {orderedQuestions.length > 0 && (
                    <ul className="list-group mb-4">
                        {orderedQuestions.map((q, index) => (
                            <li
                                key={q._id}
                                className="list-group-item d-flex justify-content-between align-items-center"
                            >
                                <div>
                                    <div className="fw-semibold">
                                        Question {index + 1}: {q.title}
                                    </div>
                                    <div className="small text-muted">
                                        {q.type === "MULTIPLE_CHOICE"
                                            ? "Multiple Choice"
                                            : q.type === "TRUE_FALSE"
                                                ? "True / False"
                                                : "Fill in the Blank"}
                                        {" • "}
                                        {q.points ?? 0} pts
                                    </div>
                                </div>
                                <div className="d-flex gap-2">
                                    <button
                                        type="button"
                                        className="btn btn-sm btn-outline-secondary"
                                        onClick={() => startEditQuestion(q)}
                                    >
                                        Edit
                                    </button>
                                    <button
                                        type="button"
                                        className="btn btn-sm btn-outline-danger"
                                        onClick={() => handleDeleteQuestion(q)}
                                    >
                                        Delete
                                    </button>
                                </div>
                            </li>
                        ))}
                    </ul>
                )}

                {/* Editor panel */}
                {draft && (
                    <div
                        className="border rounded p-3"
                        style={{ backgroundColor: "#fff" }}
                    >
                        <div className="d-flex justify-content-between align-items-center mb-3">
                            <div className="d-flex flex-wrap gap-2 align-items-center">
                                <input
                                    className="form-control"
                                    style={{ minWidth: 200 }}
                                    placeholder="Question title"
                                    value={draft.title}
                                    onChange={(e) =>
                                        setDraft({ ...draft, title: e.target.value })
                                    }
                                />

                                <select
                                    className="form-select"
                                    value={draft.type}
                                    onChange={(e) => {
                                        const nextType = e.target.value as QuestionType;
                                        setDraft({
                                            ...draft,
                                            type: nextType,
                                        });
                                    }}
                                >
                                    <option value="MULTIPLE_CHOICE">Multiple Choice</option>
                                    <option value="TRUE_FALSE">True / False</option>
                                    <option value="FILL_IN_THE_BLANK">Fill in the Blank</option>
                                </select>
                            </div>

                            <div className="d-flex align-items-center gap-1">
                                <span className="text-muted">pts:</span>
                                <input
                                    type="number"
                                    min={0}
                                    className="form-control"
                                    style={{ width: 80 }}
                                    value={draft.points}
                                    onChange={(e) =>
                                        setDraft({
                                            ...draft,
                                            points: Math.max(
                                                0,
                                                e.target.value ? parseInt(e.target.value, 10) : 0,
                                            ),
                                        })
                                    }
                                />
                            </div>
                        </div>

                        {/* Question box with REAL WYSIWYG toolbar */}
                        <div className="mb-3">
                            <div className="fw-semibold mb-1">Question:</div>
                            <div className="small text-muted mb-2">
                                Enter your question text, then use the toolbar to format it.
                            </div>

                            <div className="border rounded">
                                {/* toolbar row */}
                                <div className="border-bottom px-2 py-1 d-flex align-items-center gap-2 small">
                                    <span className="text-muted me-2">Format</span>

                                    <button
                                        type="button"
                                        className="btn btn-sm btn-light border"
                                        onClick={() => applyFormat("bold")}
                                        title="Bold"
                                    >
                                        <strong>B</strong>
                                    </button>
                                    <button
                                        type="button"
                                        className="btn btn-sm btn-light border"
                                        onClick={() => applyFormat("italic")}
                                        title="Italic"
                                    >
                                        <em>I</em>
                                    </button>
                                    <button
                                        type="button"
                                        className="btn btn-sm btn-light border"
                                        onClick={() => applyFormat("underline")}
                                        title="Underline"
                                        style={{ textDecoration: "underline" }}
                                    >
                                        U
                                    </button>
                                </div>

                                {/* contentEditable WYSIWYG area */}
                                <div
                                    ref={editorRef}
                                    className="form-control border-0"
                                    style={{
                                        borderRadius: 0,
                                        minHeight: 120,
                                        outline: "none",
                                        boxShadow: "none",
                                    }}
                                    contentEditable
                                    suppressContentEditableWarning
                                    onInput={() =>
                                        setDraft((prev) =>
                                            prev && editorRef.current
                                                ? {
                                                    ...prev,
                                                    text: editorRef.current.innerHTML,
                                                }
                                                : prev
                                        )
                                    }
                                />
                                <div className="small text-muted mt-1">
                                    {draft?.text
                                        ? ""
                                        : "Tip: Click in the box above to enter your question text."}
                                </div>

                            </div>
                        </div>


                        {renderAnswersEditor()}

                        <div className="mt-4 d-flex justify-content-end gap-2">
                            <button
                                type="button"
                                className="btn btn-light"
                                onClick={cancelEditing}
                                disabled={isSaving}
                            >
                                Cancel
                            </button>
                            <button
                                type="button"
                                className="btn btn-danger"
                                onClick={saveDraft}
                                disabled={isSaving}
                            >
                                {draft._id ? "Update Question" : "Save Question"}
                            </button>
                        </div>
                    </div>
                )}
            </>
        );
    }

    return (
        <div
            id="wd-quiz-questions-editor"
            className="p-3"
            style={{ maxWidth: 900, margin: "0 auto" }}
        >
            <QuizEditorTabs />
            {mainContent}
        </div>
    );
}
