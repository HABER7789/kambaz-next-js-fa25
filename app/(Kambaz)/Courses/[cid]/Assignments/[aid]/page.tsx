"use client";

export default function AssignmentEditor() {
    return (
        <div id="wd-assignments-editor" className="p-3">
            {/* Assignment Name */}
            <div className="row mb-3 align-items-start">
                <div className="col-sm-3 text-sm-end">
                    <label htmlFor="wd-name" className="col-form-label fw-semibold">
                        Assignment Name
                    </label>
                </div>
                <div className="col-sm-9">
                    <input
                        id="wd-name"
                        className="form-control"
                        defaultValue="A1 - ENV + HTML"
                    />
                </div>
            </div>

            {/* Description */}
            <div className="row mb-4 align-items-start">
                <div className="col-sm-3 text-sm-end">
                    <label htmlFor="wd-description" className="col-form-label fw-semibold">
                        Description
                    </label>
                </div>
                <div className="col-sm-9">
                    <textarea
                        id="wd-description"
                        className="form-control"
                        rows={8}
                        defaultValue={`The assignment is available online
Submit a link to the landing page of your Web application running on Netlify:

• Your full name and section
• Links to each of the lab assignments
• Link to the Kambaz application
• Links to all relevant source code repositories

The Kambaz application should include a link to navigate back to the landing page.`}
                    />
                </div>
            </div>

            {/* Points */}
            <div className="row mb-3 align-items-start">
                <div className="col-sm-3 text-sm-end">
                    <label htmlFor="wd-points" className="col-form-label fw-semibold">
                        Points
                    </label>
                </div>
                <div className="col-sm-9">
                    <input
                        id="wd-points"
                        type="number"
                        className="form-control"
                        defaultValue={100}
                    />
                </div>
            </div>

            {/* Assignment Group */}
            <div className="row mb-3 align-items-start">
                <div className="col-sm-3 text-sm-end">
                    <label htmlFor="wd-assignment-group" className="col-form-label fw-semibold">
                        Assignment Group
                    </label>
                </div>
                <div className="col-sm-9">
                    <select
                        id="wd-assignment-group"
                        className="form-control"
                        defaultValue="ASSIGNMENTS"
                    >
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
                    <label htmlFor="wd-display-grade-as" className="col-form-label fw-semibold">
                        Display Grade as
                    </label>
                </div>
                <div className="col-sm-9">
                    <select
                        id="wd-display-grade-as"
                        className="form-control"
                        defaultValue="PERCENTAGE"
                    >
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
                    <label htmlFor="wd-submission-type" className="col-form-label fw-semibold">
                        Submission Type
                    </label>
                </div>
                <div className="col-sm-9">
                    <select
                        id="wd-submission-type"
                        className="form-control mb-2"
                        defaultValue="ONLINE"
                    >
                        <option value="ONLINE">Online</option>
                        <option value="ON_PAPER">On Paper</option>
                        <option value="NO_SUBMISSION">No Submission</option>
                    </select>

                    <div className="border rounded p-3">
                        <div className="fw-semibold mb-2">Online Entry Options</div>

                        <div className="form-check">
                            <input
                                className="form-check-input"
                                type="checkbox"
                                id="wd-online-entry-text"
                                name="wd-online-entry"
                                value="TEXT_ENTRY"
                            />
                            <label className="form-check-label" htmlFor="wd-online-entry-text">
                                Text Entry
                            </label>
                        </div>

                        <div className="form-check">
                            <input
                                className="form-check-input"
                                type="checkbox"
                                id="wd-online-entry-url"
                                name="wd-online-entry"
                                value="WEBSITE_URL"
                            />
                            <label className="form-check-label" htmlFor="wd-online-entry-url">
                                Website URL
                            </label>
                        </div>

                        <div className="form-check">
                            <input
                                className="form-check-input"
                                type="checkbox"
                                id="wd-online-entry-media"
                                name="wd-online-entry"
                                value="MEDIA_RECORDINGS"
                            />
                            <label className="form-check-label" htmlFor="wd-online-entry-media">
                                Media Recordings
                            </label>
                        </div>

                        <div className="form-check">
                            <input
                                className="form-check-input"
                                type="checkbox"
                                id="wd-online-entry-annotation"
                                name="wd-online-entry"
                                value="STUDENT_ANNOTATION"
                            />
                            <label className="form-check-label" htmlFor="wd-online-entry-annotation">
                                Student Annotation
                            </label>
                        </div>

                        <div className="form-check">
                            <input
                                className="form-check-input"
                                type="checkbox"
                                id="wd-online-entry-file"
                                name="wd-online-entry"
                                value="FILE_UPLOADS"
                            />
                            <label className="form-check-label" htmlFor="wd-online-entry-file">
                                File Uploads
                            </label>
                        </div>
                    </div>
                </div>
            </div>

            {/* Assign section */}
            <div className="row mb-3 align-items-start">
                <div className="col-sm-3 text-sm-end">
                    <div className="fw-semibold">Assign</div>
                </div>
                <div className="col-sm-9">
                    {/* Assign to */}
                    <div className="mb-3">
                        <label htmlFor="wd-assign-to" className="form-label">
                            Assign to
                        </label>
                        <input
                            id="wd-assign-to"
                            className="form-control"
                            defaultValue="Everyone"
                        />
                    </div>

                    {/* Dates */}
                    <div className="row g-3">
                        <div className="col-md-6">
                            <label htmlFor="wd-due-date" className="form-label">
                                Due
                            </label>
                            <input
                                id="wd-due-date"
                                type="date"
                                className="form-control"
                                defaultValue="2024-05-13"
                            />
                        </div>
                        <div className="col-md-6">
                            <div className="row">
                                <div className="col-6">
                                    <label htmlFor="wd-available-from" className="form-label">
                                        Available from
                                    </label>
                                    <input
                                        id="wd-available-from"
                                        type="date"
                                        className="form-control"
                                        defaultValue="2024-05-06"
                                    />
                                </div>
                                <div className="col-6">
                                    <label htmlFor="wd-available-until" className="form-label">
                                        Until
                                    </label>
                                    <input
                                        id="wd-available-until"
                                        type="date"
                                        className="form-control"
                                        defaultValue="2024-05-20"
                                    />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Actions */}
            <div className="row mt-4">
                <div className="col-sm-9 offset-sm-3">
                    <button type="button" className="btn btn-light me-2">
                        Cancel
                    </button>
                    <button type="button" className="btn btn-danger">
                        Save
                    </button>
                </div>
            </div>
        </div>
    );
}
