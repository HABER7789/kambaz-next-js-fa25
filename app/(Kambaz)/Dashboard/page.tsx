"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Row, Col, Card, Button, FormControl, ButtonGroup } from "react-bootstrap";
import { addNewCourse, deleteCourse, updateCourse } from "../Courses/reducer";
import { useAppDispatch, useAppSelector } from "../hooks";
import { toggle, rehydrate } from "../Enrollments/reducer";

type Course = {
    _id: string;
    number: string;
    name: string;
    description: string;
    img: string;
};

type User = { _id: string; role?: "STUDENT" | "FACULTY" | "TA" } | null;

const NEW_COURSE_TEMPLATE: Course = {
    _id: "0",
    number: "New Number",
    name: "New Course",
    description: "New Description",
    img: "/images/react.png",
};

export default function Dashboard() {
    const dispatch = useAppDispatch();
    const list = useAppSelector((s) => s.coursesReducer.courses) as Course[];
    const currentUser = useAppSelector((s) => s.accountReducer.currentUser) as User;
    const enrollState = useAppSelector((s) => s.enrollmentsReducer);

    const isStaff = !!currentUser && (currentUser.role === "FACULTY" || currentUser.role === "TA");

    // Local UI toggle required by the lab ("Enrollments" button)
    const [showOnlyMyEnrollments, setShowOnlyMyEnrollments] = useState<boolean>(true);

    // Persist enrollments
    useEffect(() => {
        // load once
        const raw = localStorage.getItem("enrollments");
        if (raw) {
            try {
                dispatch(rehydrate(JSON.parse(raw)));
            } catch {
                /* ignore bad data */
            }
        }
    }, [dispatch]);

    useEffect(() => {
        localStorage.setItem("enrollments", JSON.stringify(enrollState));
    }, [enrollState]);

    const [course, setCourse] = useState<Course>({ ...NEW_COURSE_TEMPLATE });

    const onAdd = () => {
        const { number, name, description, img } = course;
        dispatch(addNewCourse({ number, name, description, img }));
        setCourse({ ...NEW_COURSE_TEMPLATE });
    };

    const onUpdate = () => dispatch(updateCourse(course));
    const onDelete = (courseId: string) => dispatch(deleteCourse(courseId));

    // Compute visible courses per lab requirements:
    // Staff: all courses, and the button can toggle to show all vs only “my enrollments” (mostly N/A for staff).
    // Non-staff: toggle between ALL courses and only enrolled ones.
    const visible = useMemo(() => {
        if (!currentUser) return list; // guests see all
        if (!showOnlyMyEnrollments) return list; // show all
        // show only courses this user is enrolled in
        return list.filter((c) =>
            enrollState.items.some((e) => e.user === currentUser._id && e.course === c._id)
        );
    }, [list, enrollState.items, currentUser, showOnlyMyEnrollments]);

    const isEnrolled = (courseId: string) =>
        !!currentUser &&
        enrollState.items.some((e) => e.user === currentUser._id && e.course === courseId);

    return (
        <div id="wd-dashboard">
            <div className="d-flex align-items-center justify-content-between">
                <h1 id="wd-dashboard-title" className="mb-0">Dashboard</h1>

                {/* Blue Enrollments toggle button (lab requirement) */}
                {currentUser && (
                    <Button
                        variant="primary"
                        onClick={() => setShowOnlyMyEnrollments((v) => !v)}
                        id="wd-enrollments-toggle"
                    >
                        {showOnlyMyEnrollments ? "Show All Courses" : "Enrollments"}
                    </Button>
                )}
            </div>
            <hr />

            {isStaff && (
                <>
                    <h5 className="d-flex align-items-center justify-content-between">
                        <span>New Course</span>
                        <span>
                            <ButtonGroup className="gap-2">
                                <Button
                                    id="wd-update-course-click"
                                    variant="warning"
                                    onClick={onUpdate}
                                >
                                    Update
                                </Button>
                                <Button
                                    id="wd-add-new-course-click"
                                    variant="primary"
                                    onClick={onAdd}
                                >
                                    Add
                                </Button>
                            </ButtonGroup>
                        </span>
                    </h5>

                    <FormControl
                        className="mb-2"
                        placeholder="Course title"
                        value={course.name}
                        onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                            setCourse({ ...course, name: e.target.value })
                        }
                    />
                    <FormControl
                        as="textarea"
                        rows={3}
                        className="mb-3"
                        placeholder="Course description"
                        value={course.description}
                        onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) =>
                            setCourse({ ...course, description: e.target.value })
                        }
                    />
                </>
            )}

            <h2 id="wd-dashboard-published">Published Courses ({visible.length})</h2>
            <hr />

            <Row className="g-4" xs={1} md={5}>
                {visible.map((c) => {
                    const enrolled = isEnrolled(c._id);
                    return (
                        <Col key={c._id} className="wd-dashboard-course" style={{ width: 300 }}>
                            <Link
                                href={`/Courses/${c._id}/Home`}
                                className="wd-dashboard-course-link text-decoration-none text-dark"
                                onClick={(e) => {
                                    // Optional: block navigation if not enrolled and not staff
                                    if (currentUser && !isStaff && !enrolled) {
                                        e.preventDefault();
                                    }
                                }}
                            >
                                <Card className="h-100">
                                    {c.img ? (
                                        <Image
                                            src={c.img}
                                            alt={c.number ? `${c.number} ${c.name}` : c.name}
                                            width={600}
                                            height={320}
                                            style={{ width: "100%", height: 160, objectFit: "cover" }}
                                        />
                                    ) : (
                                        <div style={{ height: 160, background: "#c7d5e0" }} />
                                    )}

                                    <Card.Body>
                                        <Card.Title className="wd-dashboard-course-title text-nowrap overflow-hidden">
                                            {c.name}
                                        </Card.Title>
                                        <Card.Text
                                            className="wd-dashboard-course-description overflow-hidden"
                                            style={{ height: 100 }}
                                        >
                                            {c.description}
                                        </Card.Text>

                                        <div className="d-flex justify-content-between align-items-center">
                                            <Button variant="primary">Go</Button>

                                            {/* Staff: Edit/Delete; Non-staff: Enroll/Unenroll */}
                                            {isStaff ? (
                                                <ButtonGroup className="gap-2">
                                                    <Button
                                                        id="wd-edit-course-click"
                                                        variant="warning"
                                                        onClick={(e) => {
                                                            e.preventDefault();
                                                            setCourse(c);
                                                        }}
                                                    >
                                                        Edit
                                                    </Button>
                                                    <Button
                                                        id="wd-delete-course-click"
                                                        variant="danger"
                                                        onClick={(e) => {
                                                            e.preventDefault();
                                                            onDelete(c._id);
                                                        }}
                                                    >
                                                        Delete
                                                    </Button>
                                                </ButtonGroup>
                                            ) : currentUser ? (
                                                <Button
                                                    id={enrolled ? "wd-unenroll-click" : "wd-enroll-click"}
                                                    variant={enrolled ? "danger" : "success"}
                                                    onClick={(e) => {
                                                        e.preventDefault();
                                                        dispatch(toggle({ user: currentUser._id, course: c._id }));
                                                    }}
                                                >
                                                    {enrolled ? "Unenroll" : "Enroll"}
                                                </Button>
                                            ) : null}
                                        </div>
                                    </Card.Body>
                                </Card>
                            </Link>
                        </Col>
                    );
                })}
            </Row>
        </div>
    );
}
