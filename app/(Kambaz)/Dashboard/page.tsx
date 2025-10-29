"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Row, Col, Card, Button, FormControl } from "react-bootstrap";
import { addNewCourse, deleteCourse, updateCourse } from "../Courses/reducer";
import { useAppDispatch, useAppSelector } from "../hooks";
import enrollments from "../Database/enrollments.json";

type Course = {
    _id: string;
    number: string;
    name: string;
    description: string;
    img: string;
};

type Enrollment = { _id: string; user: string; course: string };
type User = { _id: string; role?: "STUDENT" | "FACULTY" | "TA" };

const NEW_COURSE_TEMPLATE: Course = {
    _id: "0",
    number: "New Number",
    name: "New Course",
    description: "New Description",
    img: "/images/reactjs.jpg",
};

export default function Dashboard() {
    const dispatch = useAppDispatch();
    const list = useAppSelector((s) => s.coursesReducer.courses) as Course[];
    const currentUser = useAppSelector((s) => s.accountReducer.currentUser) as User | null;

    const isStaff = !!currentUser && (currentUser.role === "FACULTY" || currentUser.role === "TA");

    const [course, setCourse] = useState<Course>({ ...NEW_COURSE_TEMPLATE });

    const onAdd = () => {
        const { number, name, description, img } = course; // _id assigned in reducer
        dispatch(addNewCourse({ number, name, description, img }));
        setCourse({ ...NEW_COURSE_TEMPLATE });
    };

    const onUpdate = () => {
        dispatch(updateCourse(course));
    };

    const onDelete = (courseId: string) => {
        dispatch(deleteCourse(courseId));
    };

    
    const visible = isStaff
        ? list
        : currentUser
            ? list.filter((c) =>
                (enrollments as Enrollment[]).some((e) => e.user === currentUser._id && e.course === c._id)
            )
            : list;

    return (
        <div id="wd-dashboard">
            <h1 id="wd-dashboard-title">Dashboard</h1>
            <hr />

            {isStaff && (
                <>
                    <h5 className="d-flex align-items-center justify-content-between">
                        <span>New Course</span>
                        <span>
                            <Button
                                id="wd-update-course-click"
                                variant="warning"
                                className="me-2"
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
                {visible.map((c) => (
                    <Col key={c._id} className="wd-dashboard-course" style={{ width: 300 }}>
                        <Link
                            href={`/Courses/${c._id}/Home`}
                            className="wd-dashboard-course-link text-decoration-none text-dark"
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

                                    <div className="d-flex justify-content-between">
                                        <Button variant="primary">Go</Button>

                                        {isStaff && (
                                            <div className="d-flex gap-2">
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
                                            </div>
                                        )}
                                    </div>
                                </Card.Body>
                            </Card>
                        </Link>
                    </Col>
                ))}
            </Row>
        </div>
    );
}
