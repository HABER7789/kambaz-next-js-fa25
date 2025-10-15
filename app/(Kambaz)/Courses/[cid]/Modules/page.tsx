"use client";
import { useParams } from "next/navigation";
import { ListGroup, ListGroupItem } from "react-bootstrap";
import { BsGripVertical } from "react-icons/bs";
import ModulesControls from "./ModulesControls";
import LessonControlButtons from "./LessonControlButtons";
import ModuleControlButtons from "./ModuleControlButtons";
import modulesData from "../../../Database/modules.json";
type Lesson = { _id: string; name: string; description?: string; module: string };
type Module = { _id: string; course: string; name: string; description?: string; lessons?: Lesson[] };
export default function Modules() {
    const { cid } = useParams() as { cid: string };
    const modules = (modulesData as Module[]).filter((m) => m.course === cid);
    return (
        <div>
            <ModulesControls />
            <br />
            <br />
            <br />
            <ListGroup className="rounded-0" id="wd-modules">
                {modules.map((module, mIdx) => (
                    <ListGroupItem key={module._id} className="wd-module p-0 mb-5 fs-5 border-gray">
                        {/* Module header with numbering: 1, 2, 3 ... */}
                        <div className="wd-title p-3 ps-2 bg-secondary d-flex align-items-center">
                            <BsGripVertical className="me-2 fs-3" />
                            <span className="flex-grow-1">
                                {mIdx + 1}. {module.name}
                            </span>
                            <ModuleControlButtons />
                        </div>
                        {/* Lessons numbered as 1.1, 1.2, ... */}
                        {module.lessons && module.lessons.length > 0 && (
                            <ListGroup className="wd-lessons rounded-0">
                                {module.lessons.map((lesson, lIdx) => (
                                    <ListGroupItem key={lesson._id} className="wd-lesson p-3 ps-1 d-flex align-items-center">
                                        <BsGripVertical className="me-2 fs-3" />
                                        <span className="flex-grow-1">
                                            {mIdx + 1}.{lIdx + 1} {lesson.name}
                                        </span>
                                        <LessonControlButtons />
                                    </ListGroupItem>
                                ))}
                            </ListGroup>
                        )}
                    </ListGroupItem>
                ))}
            </ListGroup>
        </div>
    );
}