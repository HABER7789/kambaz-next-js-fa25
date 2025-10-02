"use client";

import Link from "next/link";
import { Row, Col, Card, Button } from "react-bootstrap";

type Course = {
    id: string;
    title: string;
    description: string;
    img?: string;        // optional, can be solid color if not provided
    color?: string;      // used if no image
};

const courses: Course[] = [
    { id: "1234", title: "CS1234 React JS", description: "Full Stack Software Developer", img: "/images/react.png" },
    { id: "5678", title: "PH5678 Quantum Computing", description: "Algorithms and Applications in Quantum Tech", img: "/images/quantum.jpg" },
    { id: "9012", title: "AS9012 Modern Astronomy", description: "Exploring the Universe and Galaxies", img: "/images/astro.png" },
    { id: "3456", title: "GD3456 Game Development", description: "Building 2D & 3D Games with Unity", img: "/images/game.png" },
    { id: "7890", title: "AI7890 Artificial Intelligence", description: "Machine Learning and Neural Networks", img: "/images/ai.png" },
    { id: "2222", title: "CY2222 Cybersecurity", description: "Protecting Systems and Networks", img: "/images/cyber.png" },
    { id: "3333", title: "DS3333 Data Visualization", description: "Telling Stories with Data and D3.js", img: "/images/dv.jpg" },
];

export default function Dashboard() {
    return (
        <div id="wd-dashboard">
            {/* Title + subtitle */}
            <h1 id="wd-dashboard-title" className="mb-1">Dashboard</h1>
            <hr className="mt-2" />
            <h2 id="wd-dashboard-published" className="h5 fw-semibold mb-1">
                Published Courses ({courses.length})
            </h2>
            <hr className="mt-2" />

            {/* Grid of cards (fixed width, wrap as window narrows) */}
            <Row
                className="g-0"
                style={{ columnGap: "2rem", rowGap: "2rem" }} // ~32px spacing per the rubric
            >
                {courses.map((c) => (
                    <Col key={c.id} xs="auto">              {/* auto-sized column (no stretching) */}
                        <Link
                            href={`/Courses/${c.id}`}
                            className="wd-dashboard-course-link text-decoration-none text-dark"
                        >
                            <Card style={{ width: 300 }} className="h-100 shadow-sm">  {/* fixed width */}
                                {c.img ? (
                                    <Card.Img
                                        src={c.img}
                                        alt={c.title}
                                        style={{ height: 160, objectFit: "cover" }}
                                    />
                                ) : (
                                    <div style={{ height: 160, background: "#c7d5e0" }} />
                                )}

                                <Card.Body>
                                    <Card.Title className="text-nowrap overflow-hidden">
                                        {c.title}
                                    </Card.Title>
                                    <Card.Text className="overflow-hidden" style={{ height: 100 }}>
                                        {c.description}
                                    </Card.Text>
                                    <Button variant="primary">Go</Button>
                                </Card.Body>
                            </Card>
                        </Link>
                    </Col>
                ))}
            </Row>

        </div>
    );
}
