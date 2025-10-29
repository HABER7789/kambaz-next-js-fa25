import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { courses as seedCourses } from "../Database";
import { v4 as uuidv4 } from "uuid";


export interface Course {
    _id: string;
    number: string;
    name: string;
    description: string;
    img: string;
}

interface CoursesState {
    courses: Course[];
}

type AddCoursePayload = Omit<Course, "_id">;   
type UpdateCoursePayload = Course;


const initialState: CoursesState = {
    courses: seedCourses as Course[],
};


const coursesSlice = createSlice({
    name: "courses",
    initialState,
    reducers: {
        addNewCourse: (state, { payload }: PayloadAction<AddCoursePayload>) => {
            const newCourse: Course = { ...payload, _id: uuidv4() };
            state.courses.push(newCourse);
        },

        deleteCourse: (state, { payload: courseId }: PayloadAction<string>) => {
            state.courses = state.courses.filter((course) => course._id !== courseId);
        },

        updateCourse: (state, { payload }: PayloadAction<UpdateCoursePayload>) => {
            state.courses = state.courses.map((c) => (c._id === payload._id ? payload : c));
        },
    },
});

export const { addNewCourse, deleteCourse, updateCourse } = coursesSlice.actions;
export default coursesSlice.reducer;
