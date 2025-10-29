import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import seed from "../Database/enrollments.json"; // ← use your existing file

export type Enrollment = { user: string; course: string };
type EnrollmentsState = { items: Enrollment[] };


const initialState: EnrollmentsState = {
    items: seed as Enrollment[],
};

const enrollmentsSlice = createSlice({
    name: "enrollments",
    initialState,
    reducers: {
        rehydrate: (state, action: PayloadAction<EnrollmentsState | undefined>) =>
            action.payload ?? state,
        enroll: (state, action: PayloadAction<Enrollment>) => {
            const { user, course } = action.payload;
            const exists = state.items.some((e) => e.user === user && e.course === course);
            if (!exists) state.items.push({ user, course });
        },
        unenroll: (state, action: PayloadAction<Enrollment>) => {
            const { user, course } = action.payload;
            state.items = state.items.filter((e) => !(e.user === user && e.course === course));
        },
        toggle: (state, action: PayloadAction<Enrollment>) => {
            const { user, course } = action.payload;
            const i = state.items.findIndex((e) => e.user === user && e.course === course);
            if (i === -1) state.items.push({ user, course });
            else state.items.splice(i, 1);
        },
    },
});

export const { rehydrate, enroll, unenroll, toggle } = enrollmentsSlice.actions;
export default enrollmentsSlice.reducer;
