import { createSlice, PayloadAction } from "@reduxjs/toolkit";

export type Quiz = {
    _id: string;
    course: string;
    title: string;
    description?: string;
    points: number;

    quizType?: string;
    assignmentGroup?: string;
    shuffleAnswers?: boolean;

    timeLimitEnabled?: boolean;
    timeLimitMinutes?: number | null;

    multipleAttemptsEnabled?: boolean;
    multipleAttemptsCount?: number | null;

    showCorrectAnswers?: boolean;

    accessCode?: string;
    oneQuestionAtATime?: boolean;
    webcamRequired?: boolean;
    lockQuestionsAfterAnswering?: boolean;

    published?: boolean;

    due?: string;
    availableFrom?: string;
    until?: string;
};

// ---------- Questions ----------

export type QuestionType =
    | "MULTIPLE_CHOICE"
    | "TRUE_FALSE"
    | "FILL_IN_THE_BLANK";

export type Question = {
    _id: string;
    quiz: string;
    course?: string;

    type: QuestionType;

    title: string;
    text?: string;
    points: number;

    // Multiple choice
    choices?: string[];
    correctChoiceIndex?: number;

    // True / False
    correctBoolean?: boolean;

    // Fill in the blank
    blankAnswers?: string[];
};

type QuestionsByQuiz = {
    [quizId: string]: Question[];
};

type QuizzesState = {
    quizzes: Quiz[];
    questionsByQuiz: QuestionsByQuiz;
};

const initialState: QuizzesState = {
    quizzes: [],
    questionsByQuiz: {},
};

const quizzesSlice = createSlice({
    name: "quizzes",
    initialState,
    reducers: {
        // ----- quizzes -----
        setQuizzes: (state, action: PayloadAction<Quiz[]>) => {
            state.quizzes = action.payload;
        },
        addQuiz: (state, action: PayloadAction<Quiz>) => {
            state.quizzes.unshift(action.payload);
        },
        updateQuiz: (state, action: PayloadAction<Quiz>) => {
            const updated = action.payload;
            state.quizzes = state.quizzes.map((q) =>
                q._id === updated._id ? updated : q,
            );
        },
        deleteQuiz: (state, action: PayloadAction<string>) => {
            const id = action.payload;
            state.quizzes = state.quizzes.filter((q) => q._id !== id);
            delete state.questionsByQuiz[id];
        },

        // ----- questions -----
        setQuestionsForQuiz: (
            state,
            action: PayloadAction<{ quizId: string; questions: Question[] }>,
        ) => {
            const { quizId, questions } = action.payload;
            state.questionsByQuiz[quizId] = questions;
        },
        addQuestionToQuiz: (state, action: PayloadAction<Question>) => {
            const q = action.payload;
            const list = state.questionsByQuiz[q.quiz] ?? [];
            state.questionsByQuiz[q.quiz] = [q, ...list];
        },
        updateQuestionInQuiz: (state, action: PayloadAction<Question>) => {
            const updated = action.payload;
            const list = state.questionsByQuiz[updated.quiz] ?? [];
            state.questionsByQuiz[updated.quiz] = list.map((q) =>
                q._id === updated._id ? updated : q,
            );
        },
        deleteQuestionFromQuiz: (
            state,
            action: PayloadAction<{ quizId: string; questionId: string }>,
        ) => {
            const { quizId, questionId } = action.payload;
            const list = state.questionsByQuiz[quizId] ?? [];
            state.questionsByQuiz[quizId] = list.filter(
                (q) => q._id !== questionId,
            );
        },
    },
});

export const {
    setQuizzes,
    addQuiz,
    updateQuiz,
    deleteQuiz,
    setQuestionsForQuiz,
    addQuestionToQuiz,
    updateQuestionInQuiz,
    deleteQuestionFromQuiz,
} = quizzesSlice.actions;

export default quizzesSlice.reducer;
