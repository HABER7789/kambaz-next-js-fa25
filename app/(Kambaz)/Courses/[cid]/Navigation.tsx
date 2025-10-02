"use client";

import Link from "next/link";
import { usePathname, useParams } from "next/navigation";

export default function CourseNavigation() {
    const pathname = usePathname();
    const { cid } = (useParams() as { cid?: string }) ?? {};
    const courseId = cid ?? "1234"; // falls back to 1234 if you’re using a fixed id

    const items = [
        { id: "wd-course-home-link", label: "Home", href: `/Courses/${courseId}/Home`, match: `/Courses/${courseId}/Home` },
        { id: "wd-course-modules-link", label: "Modules", href: `/Courses/${courseId}/Modules`, match: `/Courses/${courseId}/Modules` },
        { id: "wd-course-piazza-link", label: "Piazza", href: `/Courses/${courseId}/Piazza`, match: `/Courses/${courseId}/Piazza` },
        { id: "wd-course-zoom-link", label: "Zoom", href: `/Courses/${courseId}/Zoom`, match: `/Courses/${courseId}/Zoom` },
        { id: "wd-course-assignments-link", label: "Assignments", href: `/Courses/${courseId}/Assignments`, match: `/Courses/${courseId}/Assignments` },
        { id: "wd-course-quizzes-link", label: "Quizzes", href: `/Courses/${courseId}/Quizzes`, match: `/Courses/${courseId}/Quizzes` },
        { id: "wd-course-grades-link", label: "Grades", href: `/Courses/${courseId}/Grades`, match: `/Courses/${courseId}/Grades` },
        // Match any People subroute (e.g., /People/Table)
        { id: "wd-course-people-link", label: "People", href: `/Courses/${courseId}/People/Table`, match: `/Courses/${courseId}/People` },
    ];

    return (
        <div id="wd-courses-navigation" className="wd list-group fs-5 rounded-0">
            {items.map((it) => {
                const isActive = pathname.startsWith(it.match);
                return (
                    <Link
                        key={it.id}
                        id={it.id}
                        href={it.href}
                        className={`list-group-item border-0 ${isActive ? "active" : "text-danger"}`}
                    >
                        {it.label}
                    </Link>
                );
            })}
        </div>
    );
}
