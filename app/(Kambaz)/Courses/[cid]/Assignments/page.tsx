"use client";

import Link from "next/link";
import { Button, Form, InputGroup, Badge } from "react-bootstrap";
import { FiSearch } from "react-icons/fi";
import { BsGripVertical } from "react-icons/bs";
import { IoEllipsisVertical } from "react-icons/io5";
import { FaPlus, FaCaretDown } from "react-icons/fa6";
import GreenCheckmark from "../Modules/GreenCheckmark";

export default function Assignments() {
    return (
        <div id="wd-assignments">
            {/* Top: search (left) + buttons (right) */}
            <div className="d-flex align-items-center justify-content-between mb-3">
                <div className="flex-grow-1" style={{ maxWidth: 420 }}>
                    <InputGroup>
                        <InputGroup.Text className="bg-white">
                            <FiSearch />
                        </InputGroup.Text>
                        <Form.Control id="wd-search-assignment" placeholder="Search..." />
                    </InputGroup>
                </div>
                <div className="ms-3">
                    <Button id="wd-add-assignment-group" variant="secondary" className="me-2">
                        <FaPlus className="me-1" /> Group
                    </Button>
                    <Button id="wd-add-assignment" variant="danger">
                        <FaPlus className="me-1" /> Assignment
                    </Button>
                </div>
            </div>

            {/* Group “card” */}
            <div className="border rounded mb-3">
                {/* Header bar */}
                <div className="bg-secondary px-3 py-2 d-flex align-items-center border-bottom">
                    <BsGripVertical className="wd-grip me-2" />
                    <FaCaretDown className="me-2 fs-5 text-dark" />
                    <h3 id="wd-assignments-title" className="m-0 me-auto fw-semibold">
                        ASSIGNMENTS
                    </h3>
                    <Badge bg="light" text="dark" className="me-2 border">
                        40% of Total
                    </Badge>
                    <Button size="sm" variant="light" className="border me-1">
                        <FaPlus />
                    </Button>
                    <IoEllipsisVertical className="fs-5 text-secondary" />
                </div>

                {/* List with green left border */}
                <div className="border-start border-4 border-success bg-white">
                    <ul id="wd-assignment-list" className="list-unstyled m-0">
                        {/* A1 */}
                        <li className="wd-assignment-list-item p-3 border-bottom">
                            <div className="d-flex align-items-start">
                                <BsGripVertical className="wd-grip me-2" />
                                <div className="flex-grow-1">
                                    <Link
                                        href="/Courses/1234/Assignments/123"
                                        className="wd-assignment-link fw-semibold text-decoration-none text-dark"
                                    >
                                        A1 - ENV + HTML
                                    </Link>
                                    <div className="text-muted small mt-1">
                                        <span className="text-danger fw-semibold">Multiple Modules</span>
                                        &nbsp;|&nbsp; Not available until May 6 at 12:00am
                                        &nbsp;|&nbsp; <strong>Due</strong> May 13 at 11:59pm
                                        &nbsp;|&nbsp; 100 pts
                                    </div>
                                </div>
                                <div className="ms-2 d-inline-flex align-items-center gap-2">
                                    <GreenCheckmark />
                                    <IoEllipsisVertical className="fs-5" />
                                </div>
                            </div>
                        </li>

                        {/* A2 */}
                        <li className="wd-assignment-list-item p-3 border-bottom">
                            <div className="d-flex align-items-start">
                                <BsGripVertical className="wd-grip me-2" />
                                <div className="flex-grow-1">
                                    <Link
                                        href="/Courses/1234/Assignments/234"
                                        className="wd-assignment-link fw-semibold text-decoration-none text-dark"
                                    >
                                        A2 - CSS + BOOTSTRAP
                                    </Link>
                                    <div className="text-muted small mt-1">
                                        <span className="text-danger fw-semibold">Multiple Modules</span>
                                        &nbsp;|&nbsp; Not available until May 13 at 12:00am
                                        &nbsp;|&nbsp; <strong>Due</strong> May 20 at 11:59pm
                                        &nbsp;|&nbsp; 100 pts
                                    </div>
                                </div>
                                <div className="ms-2 d-inline-flex align-items-center gap-2">
                                    <GreenCheckmark />
                                    <IoEllipsisVertical className="fs-5" />
                                </div>
                            </div>
                        </li>

                        {/* A3 */}
                        <li className="wd-assignment-list-item p-3">
                            <div className="d-flex align-items-start">
                                <BsGripVertical className="wd-grip me-2" />
                                <div className="flex-grow-1">
                                    <Link
                                        href="/Courses/1234/Assignments/345"
                                        className="wd-assignment-link fw-semibold text-decoration-none text-dark"
                                    >
                                        A3 - JAVASCRIPT + REACT
                                    </Link>
                                    <div className="text-muted small mt-1">
                                        <span className="text-danger fw-semibold">Multiple Modules</span>
                                        &nbsp;|&nbsp; Not available until May 20 at 12:00am
                                        &nbsp;|&nbsp; <strong>Due</strong> May 27 at 11:59pm
                                        &nbsp;|&nbsp; 100 pts
                                    </div>
                                </div>
                                <div className="ms-2 d-inline-flex align-items-center gap-2">
                                    <GreenCheckmark />
                                    <IoEllipsisVertical className="fs-5" />
                                </div>
                            </div>
                        </li>
                    </ul>
                </div>
            </div>
        </div>
    );
}
