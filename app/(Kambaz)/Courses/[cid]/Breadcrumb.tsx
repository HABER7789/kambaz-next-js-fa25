"use client";

import { usePathname } from "next/navigation";

export default function Breadcrumb({ courseName }: { courseName?: string }) {
    const pathname = usePathname() || "";

    const parts = pathname.split("/").filter(Boolean);
    const last = parts[parts.length - 1];
    const prev = parts[parts.length - 2];
    const cidIndex = parts.indexOf("Courses");
    const cid = cidIndex >= 0 ? parts[cidIndex + 1] : undefined;

    let section = "Home";

    if (last && last !== cid) {
        section = last;

        // /Courses/:cid/People/Table -> People
        if (section === "Table" && prev === "People") {
            section = "People";
        }

        // Any nested quizzes route like /Courses/:cid/Quizzes/:qid[/...]
        // should show "Quizzes" instead of the quiz id
        if (prev === "Quizzes" && last !== "Quizzes") {
            section = "Quizzes";
        }
    }

    // Capitalize first letter
    section = section.slice(0, 1).toUpperCase() + section.slice(1);

    return (
        <span>
            {courseName ?? `Course ${cid ?? ""}`} &gt; {section}
        </span>
    );
}
