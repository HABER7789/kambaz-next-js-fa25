"use client";
import { useState } from "react";
import { useParams } from "next/navigation";
import { ListGroup, ListGroupItem, FormControl } from "react-bootstrap";
import { BsGripVertical } from "react-icons/bs";
import ModulesControls from "./ModulesControls";
import LessonControlButtons from "./LessonControlButtons";
import ModuleControlButtons from "./ModuleControlButtons";
import { addModule, deleteModule, editModule, updateModule } from "./reducer";
import { useAppDispatch, useAppSelector } from "../../../hooks";

type Lesson = { _id: string; name: string; description: string; module: string };
type Module = {
    _id: string;
    course: string;
    name: string;
    description: string;
    lessons: Lesson[];
    editing?: boolean;
};

export default function Modules() {
    const { cid } = useParams() as { cid: string };

    const [moduleName, setModuleName] = useState<string>("");
    const dispatch = useAppDispatch();

    const modules = useAppSelector((s) => s.modulesReducer.modules) as Module[];

    return (
        <div>
            <ModulesControls
                moduleName={moduleName}
                setModuleName={setModuleName}
                addModule={() => {
                    dispatch(addModule({ name: moduleName, course: cid }));
                    setModuleName("");
                }}
            />
            <br />
            <br />
            <br />
            <ListGroup className="rounded-0" id="wd-modules">
                {modules
                    .filter((m: Module) => m.course === cid)
                    .map((module: Module, mIdx: number) => (
                        <ListGroupItem
                            key={module._id}
                            className="wd-module p-0 mb-5 fs-5 border-gray"
                        >
                            <div className="wd-title p-3 ps-2 bg-secondary d-flex align-items-center">
                                <BsGripVertical className="me-2 fs-3" />
                                {!module.editing && (
                                    <span className="flex-grow-1">
                                        {mIdx + 1}. {module.name}
                                    </span>
                                )}
                                {module.editing && (
                                    <FormControl
                                        className="w-50 d-inline-block flex-grow-1"
                                        value={module.name}
                                        onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                                            dispatch(updateModule({ ...module, name: e.target.value }))
                                        }
                                        onKeyDown={(e: React.KeyboardEvent<HTMLInputElement>) => {
                                            if (e.key === "Enter") {
                                                dispatch(updateModule({ ...module, editing: false }));
                                            }
                                        }}
                                    />
                                )}
                                <ModuleControlButtons
                                    moduleId={module._id}
                                    deleteModule={(id) => dispatch(deleteModule(id))}
                                    editModule={(id) => dispatch(editModule(id))}
                                />
                            </div>

                            {module.lessons && module.lessons.length > 0 && (
                                <ListGroup className="wd-lessons rounded-0">
                                    {module.lessons.map((lesson, lIdx) => (
                                        <ListGroupItem
                                            key={lesson._id}
                                            className="wd-lesson p-3 ps-1 d-flex align-items-center"
                                        >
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
