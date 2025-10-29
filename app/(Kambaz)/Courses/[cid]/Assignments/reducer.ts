import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import seed from "../../../Database/assignments.json";
import { v4 as uuidv4 } from "uuid";


export type Assignment = {
    _id: string;
    course: string;
    title: string;
    points: number;
    due: string;
    availableFrom?: string;
    description?: string;
};

type AssignmentsState = {
    assignments: Assignment[];
};


type NewAssignmentPayload = Omit<Assignment, "_id"> & Partial<Pick<Assignment, "_id">>;
type UpdateAssignmentPayload = Assignment;


const initialState: AssignmentsState = {
    assignments: seed as Assignment[],
};


const assignmentsSlice = createSlice({
    name: "assignments",
    initialState,
    reducers: {
        addAssignment: (state, action: PayloadAction<NewAssignmentPayload>) => {
            const p = action.payload;
            const a: Assignment = {
                _id: p._id ?? uuidv4(),
                course: p.course,
                title: p.title ?? "New Assignment",
                points: p.points ?? 100,
                due: p.due ?? new Date().toISOString(),
                availableFrom: p.availableFrom,
                description: p.description ?? "",
            };

            state.assignments.unshift(a);
        },

        updateAssignment: (state, action: PayloadAction<UpdateAssignmentPayload>) => {
            const updated = action.payload;
            state.assignments = state.assignments.map((a) =>
                a._id === updated._id ? updated : a
            );
        },

        deleteAssignment: (state, action: PayloadAction<string>) => {
            const id = action.payload;
            state.assignments = state.assignments.filter((a) => a._id !== id);
        },
    },
});

export const { addAssignment, updateAssignment, deleteAssignment } = assignmentsSlice.actions;
export default assignmentsSlice.reducer;
