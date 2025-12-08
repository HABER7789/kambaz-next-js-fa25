"use client";

import Link from "next/link";
import { usePathname, useParams } from "next/navigation";

export default function QuizEditorTabs() {
    const pathname = usePathname() || "";
    const { cid, qid } = useParams() as { cid: string; qid: string };

    const base = `/Courses/${cid}/Quizzes/${qid}`;
    const onQuestions = pathname.endsWith("/Questions");

    return (
        <ul className="nav nav-tabs mb-3">
            <li className="nav-item">
                <Link
                    href={base}
                    className={`nav-link ${onQuestions ? "" : "active"}`}
                    id="wd-quiz-tab-details"
                >
                    Details
                </Link>
            </li>
            <li className="nav-item">
                <Link
                    href={`${base}/Questions`}
                    className={`nav-link ${onQuestions ? "active" : ""}`}
                    id="wd-quiz-tab-questions"
                >
                    Questions
                </Link>
            </li>
        </ul>
    );
}
