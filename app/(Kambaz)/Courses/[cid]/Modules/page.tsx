"use client";

import { ListGroup, ListGroupItem } from "react-bootstrap";
import ModulesControls from "./ModulesControls";
import LessonControlButtons from "./LessonControlButtons";
import ModuleControlButtons from "./ModuleControlButtons";
import { BsGripVertical } from "react-icons/bs";


export default function Modules() {
    return (
        <div>

            <ModulesControls />
            <br /><br /><br />
            <ListGroup className="rounded-0" id="wd-modules">
                {/* Week 1, Lecture 1 */}
                <ListGroupItem className="wd-module p-0 mb-5 fs-5 border-gray">
                    <div className="wd-title p-3 ps-2 bg-secondary d-flex align-items-center">
                        <BsGripVertical className="me-2 fs-3" />
                        <span className="flex-grow-1">
                            Week 1, Lecture 1 - Course Introduction, Syllabus, Agenda
                        </span>
                        <ModuleControlButtons />
                    </div>

                    <ListGroup className="wd-lessons rounded-0">
                        <ListGroupItem className="wd-lesson p-3 ps-1">
                            <BsGripVertical className="me-2 fs-3" />
                            LEARNING OBJECTIVES<LessonControlButtons />
                        </ListGroupItem>
                        <ListGroupItem className="wd-lesson p-3 ps-1">
                            <BsGripVertical className="me-2 fs-3" />
                            Introduction to the course <LessonControlButtons />
                        </ListGroupItem>
                        <ListGroupItem className="wd-lesson p-3 ps-1">
                            <BsGripVertical className="me-2 fs-3" />
                            Learn what is Web Development <LessonControlButtons />
                        </ListGroupItem>

                        <ListGroupItem className="wd-lesson p-3 ps-1">
                            <BsGripVertical className="me-2 fs-3" />
                            READING <LessonControlButtons />
                        </ListGroupItem>
                        <ListGroupItem className="wd-lesson p-3 ps-1">
                            <BsGripVertical className="me-2 fs-3" />
                            Full Stack Developer - Chapter 1 - Introduction
                        </ListGroupItem>
                        <ListGroupItem className="wd-lesson p-3 ps-1">
                            <BsGripVertical className="me-2 fs-3" />
                            Full Stack Developer - Chapter 2 - Creating User Interfaces With HTML
                            
                        </ListGroupItem>

                    </ListGroup>
                </ListGroupItem>

                {/* Week 1, Lecture 2 */}
                <ListGroupItem className="wd-module p-0 mb-5 fs-5 border-gray">
                    <div className="wd-title p-3 ps-2 bg-secondary d-flex align-items-center">
                        <BsGripVertical className="me-2 fs-3" />
                        <span className="flex-grow-1">
                            Week 2
                        </span>
                        <ModuleControlButtons />
                    </div>
                    <ListGroup className="wd-lessons rounded-0">
                        <ListGroupItem className="wd-lesson p-3 ps-1">
                            <BsGripVertical className="me-2 fs-3" />
                            LEARNING OBJECTIVES <LessonControlButtons />
                        </ListGroupItem>
                        <ListGroupItem className="wd-lesson p-3 ps-1">
                            <BsGripVertical className="me-2 fs-3" />
                            Learn how to create user interfaces with HTML <LessonControlButtons />
                        </ListGroupItem>
                        <ListGroupItem className="wd-lesson p-3 ps-1">
                            <BsGripVertical className="me-2 fs-3" />
                            Deploy the assignment to Netlify
                        </ListGroupItem>
                    </ListGroup>
                </ListGroupItem>


                <ListGroupItem className="wd-module p-0 mb-5 fs-5 border-gray">
                    <div className="wd-title p-3 ps-2 bg-secondary d-flex align-items-center">
                        <BsGripVertical className="me-2 fs-3" />
                        <span className="flex-grow-1">
                            Week 3
                        </span>
                        <ModuleControlButtons />
                    </div>
                </ListGroupItem>

            </ListGroup>
        </div>
    );
}
