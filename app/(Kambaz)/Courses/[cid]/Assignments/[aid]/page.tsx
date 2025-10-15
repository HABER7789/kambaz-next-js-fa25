"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import assignmentsData from "../../../../Database/assignments.json";

type Assignment = {
    _id: string;
    course: string;
    title: string;
    points: number;
    due: string;
    availableFrom?: string;
    description?: string;
};

export default function AssignmentEditor() {

    const { cid, aid } = useParams() as { cid: string; aid: string };
    const [assignees, setAssignees] = useState<string[]>(["Everyone"]);


    const a = (assignmentsData as Assignment[]).find(
        (x) => x._id === aid && x.course === cid
    );


    if (!a) {
        return <div className="text-muted">Assignment not found.</div>;
    }

    const handleAssigneesChange = (e: React.ChangeEvent<HTMLSelectElement>) =>
        setAssignees(Array.from(e.target.selectedOptions, (o) => o.value));

    return (
        <div id="wd-assignments-editor" className="p-3" style={{ maxWidth: 720, margin: "0 auto" }}>
            {/* Assignment Name */}
            <div className="row mb-3 align-items-start">
                <div className="col-sm-3 text-sm-end">
                    <label htmlFor="wd-name" className="col-form-label">Assignment Name</label>
                </div>
                <div className="col-sm-9">
                    <input id="wd-name" className="form-control" defaultValue={a.title} />
                </div>
            </div>

            {/* Description */}
            <div className="row mb-4 align-items-start">
                <div className="col-sm-3 text-sm-end">
                    <label className="col-form-label">Description</label>
                </div>
                <div className="col-sm-9">
                    <div className="form-control" style={{ minHeight: 160 }}>
                        <p className="mb-2">{a.description ?? "Describe the assignment here."}</p>
                    </div>
                </div>
            </div>

            {/* Points */}
            <div className="row mb-3 align-items-start">
                <div className="col-sm-3 text-sm-end">
                    <label htmlFor="wd-points" className="col-form-label">Points</label>
                </div>
                <div className="col-sm-9">
                    <input id="wd-points" type="number" className="form-control" defaultValue={a.points} />
                </div>
            </div>

            {/* Assign card */}
            <div className="row mb-3 align-items-start">
                <div className="col-sm-3 text-sm-end">
                    <div className="col-form-label">Assign</div>
                </div>
                <div className="col-sm-9">
                    <div className="border rounded p-3">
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
                            <div className="mt-2">
                                {assignees.map((x) => (
                                    <span key={x} className="badge bg-light text-dark me-2">{x}</span>
                                ))}
                            </div>
                        </div>

                        <div className="row g-3">
                            <div className="col-md-6">
                                <label htmlFor="wd-due-dt" className="form-label">Due</label>
                                <input
                                    id="wd-due-dt"
                                    type="datetime-local"
                                    className="form-control"
                                    defaultValue={a.due.slice(0, 16)}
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
                                            defaultValue={a.availableFrom?.slice(0, 16)}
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
                <div className="col-sm-9 offset-sm-3 d-flex gap-2">
                    <Link href={`/Courses/${cid}/Assignments`} className="btn btn-light">Cancel</Link>
                    <Link href={`/Courses/${cid}/Assignments`} className="btn btn-danger">Save</Link>
                </div>
            </div>
        </div>
    );
}
