"use client";

import Link from "next/link";
import { useMemo, useEffect } from "react";
import { useParams } from "next/navigation";
import { useDispatch, useSelector } from "react-redux";

import { InputGroup, Form, Button, Badge } from "react-bootstrap";
import { FiSearch } from "react-icons/fi";
import { BsGripVertical } from "react-icons/bs";
import { IoEllipsisVertical } from "react-icons/io5";
import { FaPlus, FaCaretDown } from "react-icons/fa6";

import GreenCheckmark from "../Modules/GreenCheckmark";

import type { RootState } from "../../../store";
import {
  setQuizzes,
  deleteQuiz,
  updateQuiz,
  type Quiz,
} from "./reducer";
import * as client from "../../client";

function formatDateTime(value?: string) {
  if (!value) return "No due date";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "No due date";
  return d.toLocaleString();
}

export default function QuizzesPage() {
  const { cid } = useParams() as { cid: string };
  const dispatch = useDispatch();

  const currentUser = useSelector(
    (s: RootState) => s.account.currentUser,
  ) as { role?: string } | null;

  const canManageQuizzes =
    !!currentUser &&
    (currentUser.role === "FACULTY" ||
      currentUser.role === "TA" ||
      currentUser.role === "ADMIN");

  const allQuizzes = useSelector((s: RootState) =>
    (s.quizzes.quizzes as Quiz[]).filter((q) => q.course === cid),
  );

  // Students see only published quizzes
  const quizzes = useMemo(
    () =>
      canManageQuizzes
        ? allQuizzes
        : allQuizzes.filter((q) => !!q.published),
    [allQuizzes, canManageQuizzes],
  );

  const handleDeleteQuiz = async (quizId: string) => {
    if (!canManageQuizzes) return;

    const ok = window.confirm("Are you sure you want to delete this quiz?");
    if (!ok) return;

    try {
      await client.deleteQuizOnServer(quizId);
      dispatch(deleteQuiz(quizId));
    } catch (err) {
      console.error("Failed to delete quiz", err);
      alert("Unable to delete quiz. Please try again.");
    }
  };

  const handleTogglePublished = async (quiz: Quiz) => {
    if (!canManageQuizzes) return;

    try {
      const updatedFromServer = await client.updateQuizOnServer({
        ...quiz,
        published: !quiz.published,
      });
      dispatch(updateQuiz(updatedFromServer));
    } catch (err) {
      console.error("Failed to toggle publish", err);
      alert("Unable to update publish status. Please try again.");
    }
  };

  // Load quizzes from server when course changes
  useEffect(() => {
    const fetchQuizzes = async () => {
      const data = await client.findQuizzesForCourse(cid);
      dispatch(setQuizzes(data));
    };
    fetchQuizzes();
  }, [cid, dispatch]);

  return (
    <div id="wd-quizzes">
      {/* Top toolbar: search + Add Quiz */}
      <div className="d-flex align-items-center justify-content-between mb-3">
        <div className="flex-grow-1" style={{ maxWidth: 420 }}>
          <InputGroup>
            <InputGroup.Text className="bg-white">
              <FiSearch />
            </InputGroup.Text>
            <Form.Control
              id="wd-search-quiz"
              placeholder="Search quizzes..."
            />
          </InputGroup>
        </div>

        {canManageQuizzes && (
          <div className="ms-3">
            <Link
              id="wd-add-quiz"
              href={`/Courses/${cid}/Quizzes/New`}
              className="btn btn-danger"
            >
              <FaPlus className="me-1" /> Quiz
            </Link>
          </div>
        )}
      </div>

      {/* Quizzes group card */}
      <div className="border rounded mb-3">
        <div className="bg-secondary px-3 py-2 d-flex align-items-center border-bottom">
          <BsGripVertical className="wd-grip me-2" />
          <FaCaretDown className="me-2 fs-5 text-dark" />
          <h3 id="wd-quizzes-title" className="m-0 me-auto fw-semibold">
            QUIZZES
          </h3>

          <Badge bg="light" text="dark" className="me-2 border">
            20% of Total
          </Badge>

          {canManageQuizzes && (
            <Button
              size="sm"
              variant="light"
              className="border me-1"
              title="Add Quiz to this group"
            >
              <FaPlus />
            </Button>
          )}
          <IoEllipsisVertical className="fs-5 text-secondary" />
        </div>

        <div className="border-start border-4 border-success bg-white">
          <ul id="wd-quiz-list" className="list-unstyled m-0">
            {quizzes.length === 0 && (
              <li className="p-3 text-muted">
                No quizzes for this course yet.
              </li>
            )}

            {quizzes.map((q) => (
              <li
                key={q._id}
                className="wd-quiz-list-item p-3 border-bottom"
              >
                <div className="d-flex align-items-start">
                  <BsGripVertical className="wd-grip me-2" />

                  <div className="flex-grow-1">
                    <div className="d-flex align-items-center gap-2 mb-1">
                      {/* Publish / Unpublish indicator (clickable for faculty) */}
                      {canManageQuizzes ? (
                        <button
                          type="button"
                          className="btn btn-link p-0 border-0 bg-transparent"
                          onClick={() => handleTogglePublished(q)}
                          title={
                            q.published
                              ? "Click to unpublish"
                              : "Click to publish"
                          }
                        >
                          {q.published ? (
                            <GreenCheckmark />
                          ) : (
                            <span
                              className="border rounded-circle d-inline-block"
                              style={{
                                width: 16,
                                height: 16,
                                borderColor: "red",
                              }}
                            />
                          )}
                        </button>
                      ) : q.published ? (
                        <GreenCheckmark />
                      ) : (
                        <span
                          className="border rounded-circle d-inline-block"
                          style={{
                            width: 16,
                            height: 16,
                            borderColor: "red",
                          }}
                          title="Not Published"
                        />
                      )}

                      <Link
                        href={`/Courses/${cid}/Quizzes/${q._id}/Details`}
                        className="wd-quiz-link fw-semibold text-decoration-none text-dark"
                      >
                        {q.title}
                      </Link>
                    </div>

                    <div className="text-muted small mt-1">
                      <span className="text-danger fw-semibold">Quiz</span>
                      &nbsp;|&nbsp; <strong>Due</strong>{" "}
                      {formatDateTime(q.due)}
                      &nbsp;|&nbsp; {q.points} pts
                    </div>
                  </div>

                  <div className="ms-2 d-inline-flex align-items-center gap-2">
                    {canManageQuizzes && (
                      <>
                        <button
                          type="button"
                          className="btn btn-sm btn-outline-danger"
                          onClick={() => handleDeleteQuiz(q._id)}
                        >
                          Delete
                        </button>
                        <IoEllipsisVertical className="fs-5" />
                      </>
                    )}
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
