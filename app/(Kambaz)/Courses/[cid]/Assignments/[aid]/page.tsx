"use client";

import { useState } from "react";

export default function AssignmentEditor() {
    const [assignees, setAssignees] = useState<string[]>(["Everyone"]);

    const handleAssigneesChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const selected = Array.from(e.target.selectedOptions, (o) => o.value);
        setAssignees(selected);
    };

    return (
        <div id="wd-assignments-editor" className="p-3" style={{ maxWidth: 720, margin: "0 auto" }}>
            {/* Assignment Name */}
            <div className="row mb-3 align-items-start">
                <div className="col-sm-3 text-sm-end">
                    <label htmlFor="wd-name" className="col-form-label">Assignment Name</label>
                </div>
                <div className="col-sm-9">
                    <input id="wd-name" className="form-control" defaultValue="A1" />
                </div>
            </div>

            {/* Description */}
            <div className="row mb-4 align-items-start">
                <div className="col-sm-3 text-sm-end">
                    <label className="col-form-label">Description</label>
                </div>
                <div className="col-sm-9">
                    <div className="form-control" style={{ minHeight: 160 }}>
                        <p className="mb-2">Submit a link to the landing page of your Web application.</p>
                        <ul className="mb-2">
                            <li>Your full name and section</li>
                            <li>Links to each of the lab assignments</li>
                            <li>Link to the Kambaz application</li>
                            <li>Links to all relevant source code repositories</li>
                        </ul>
                        <p className="mb-0">
                            The Kambaz application should include a link to navigate back to the landing page.
                        </p>
                    </div>
                </div>
            </div>

            {/* Points */}
            <div className="row mb-3 align-items-start">
                <div className="col-sm-3 text-sm-end">
                    <label htmlFor="wd-points" className="col-form-label">Points</label>
                </div>
                <div className="col-sm-9">
                    <input id="wd-points" type="number" className="form-control" defaultValue={100} />
                </div>
            </div>

            {/* Assignment Group */}
            <div className="row mb-3 align-items-start">
                <div className="col-sm-3 text-sm-end">
                    <label htmlFor="wd-assignment-group" className="col-form-label">Assignment Group</label>
                </div>
                <div className="col-sm-9">
                    <select id="wd-assignment-group" className="form-select" defaultValue="ASSIGNMENTS">
                        <option value="ASSIGNMENTS">ASSIGNMENTS</option>
                        <option value="QUIZZES">QUIZZES</option>
                        <option value="EXAMS">EXAMS</option>
                        <option value="PROJECT">PROJECT</option>
                    </select>
                </div>
            </div>

            {/* Display Grade as */}
            <div className="row mb-3 align-items-start">
                <div className="col-sm-3 text-sm-end">
                    <label htmlFor="wd-display-grade-as" className="col-form-label">Display Grade as</label>
                </div>
                <div className="col-sm-9">
                    <select id="wd-display-grade-as" className="form-select" defaultValue="PERCENTAGE">
                        <option value="PERCENTAGE">Percentage</option>
                        <option value="POINTS">Points</option>
                        <option value="LETTER_GRADE">Letter Grade</option>
                        <option value="GPA">GPA Scale</option>
                    </select>
                </div>
            </div>

            {/* Submission Type + Online Entry Options */}
            <div className="row mb-3 align-items-start">
                <div className="col-sm-3 text-sm-end">
                    <label htmlFor="wd-submission-type" className="col-form-label">Submission Type</label>
                </div>
                <div className="col-sm-9">
                    <select id="wd-submission-type" className="form-select mb-2" defaultValue="ONLINE">
                        <option value="ONLINE">Online</option>
                        <option value="ON_PAPER">On Paper</option>
                        <option value="NO_SUBMISSION">No Submission</option>
                    </select>

                    <div className="border rounded p-3">
                        <div className="fw-semibold mb-2">Online Entry Options</div>

                        <div className="form-check mb-1">
                            <input className="form-check-input" type="checkbox" id="wd-online-entry-text" />
                            <label className="form-check-label" htmlFor="wd-online-entry-text">Text Entry</label>
                        </div>

                        <div className="form-check mb-1">
                            <input
                                className="form-check-input"
                                type="checkbox"
                                id="wd-online-entry-url"
                                defaultChecked
                            />
                            <label className="form-check-label" htmlFor="wd-online-entry-url">Website URL</label>
                        </div>

                        <div className="form-check mb-1">
                            <input className="form-check-input" type="checkbox" id="wd-online-entry-media" />
                            <label className="form-check-label" htmlFor="wd-online-entry-media">Media Recordings</label>
                        </div>

                        <div className="form-check mb-1">
                            <input className="form-check-input" type="checkbox" id="wd-online-entry-annotation" />
                            <label className="form-check-label" htmlFor="wd-online-entry-annotation">Student Annotation</label>
                        </div>

                        <div className="form-check">
                            <input className="form-check-input" type="checkbox" id="wd-online-entry-file" />
                            <label className="form-check-label" htmlFor="wd-online-entry-file">File Uploads</label>
                        </div>
                    </div>
                </div>
            </div>

            {/* Assign section */}
            <div className="row mb-3 align-items-start">
                <div className="col-sm-3 text-sm-end">
                    <div className="col-form-label">Assign</div>
                </div>
                <div className="col-sm-9">
                    <div className="border rounded p-3">
                        {/* Assign to */}
                        <div className="mb-3">
                            <label htmlFor="wd-assign-to" className="form-label">Assign to</label>
                            <select
                                id="wd-assign-to"
                                className="form-select"
                                multiple
                                value={assignees}
                                onChange={handleAssigneesChange}
                            >
                                <option value="Everyone">Everyone</option>
                                <option value="Section A">Section A</option>
                                <option value="Section B">Section B</option>
                                <option value="Section C">Section C</option>
                            </select>

                            {/* Display selected like Canvas chips */}
                            <div className="mt-2">
                                {assignees.map((a) => (
                                    <span key={a} className="badge bg-light text-dark me-2">{a}</span>
                                ))}
                            </div>
                        </div>

                        {/* Dates */}
                        <div className="row g-3">
                            <div className="col-md-6">
                                <label htmlFor="wd-due-dt" className="form-label">Due</label>
                                <input
                                    id="wd-due-dt"
                                    type="datetime-local"
                                    className="form-control"
                                    defaultValue="2024-05-13T23:59"
                                />
                            </div>

                            <div className="col-md-6">
                                <div className="row">
                                    <div className="col-6">
                                        <label htmlFor="wd-available-from" className="form-label">Available from</label>
                                        <input
                                            id="wd-available-from"
                                            type="datetime-local"
                                            className="form-control"
                                            defaultValue="2024-05-06T12:00"
                                        />
                                    </div>
                                    <div className="col-6">
                                        <label htmlFor="wd-available-until" className="form-label">Until</label>
                                        <input id="wd-available-until" type="datetime-local" className="form-control" />
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>{/* /card */}
                </div>
            </div>

            {/* Actions */}
            <div className="row mt-4">
                <div className="col-sm-9 offset-sm-3">
                    <button type="button" className="btn btn-light me-2">Cancel</button>
                    <button type="button" className="btn btn-danger">Save</button>
                </div>
            </div>
        </div>
    );
}
