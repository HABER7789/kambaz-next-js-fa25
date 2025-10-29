import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { modules as seedModules } from "../../../Database";
import { v4 as uuidv4 } from "uuid";

// ---- Types aligned to modules.json
export interface Lesson {
    _id: string;
    name: string;
    description: string;
    module: string; // module id
}

export interface Module {
    _id: string;
    name: string;
    description: string;
    course: string;   // course id
    lessons: Lesson[];
    editing?: boolean;
}

interface ModulesState {
    modules: Module[];
}

type AddModulePayload = {
    name: string;
    course: string;
    description?: string; // optional when creating
};

type UpdateModulePayload = Module;

// ---- Initial state
const initialState: ModulesState = {
    modules: seedModules as Module[],
};

// ---- Slice
const modulesSlice = createSlice({
    name: "modules",
    initialState,
    reducers: {
        addModule: (state, { payload }: PayloadAction<AddModulePayload>) => {
            const newModule: Module = {
                _id: uuidv4(),
                name: payload.name,
                description: payload.description ?? "",
                course: payload.course,
                lessons: [],
            };
            state.modules.push(newModule);
        },

        deleteModule: (state, { payload: moduleId }: PayloadAction<string>) => {
            state.modules = state.modules.filter((m) => m._id !== moduleId);
        },

        updateModule: (state, { payload }: PayloadAction<UpdateModulePayload>) => {
            state.modules = state.modules.map((m) => (m._id === payload._id ? payload : m));
        },

        editModule: (state, { payload: moduleId }: PayloadAction<string>) => {
            state.modules = state.modules.map((m) =>
                m._id === moduleId ? { ...m, editing: true } : m
            );
        },
    },
});

export const { addModule, deleteModule, updateModule, editModule } = modulesSlice.actions;
export default modulesSlice.reducer;
