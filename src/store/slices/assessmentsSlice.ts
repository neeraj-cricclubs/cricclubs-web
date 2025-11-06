import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { set } from "lodash";
import { Assessments } from "../../screens/Assessments/Assessments.interfaces";

interface InitialValues {
  selectedAssessment?: Assessments;
}

const initialValues: InitialValues = {};

export const assessmentsSlice = createSlice({
  name: "assessments",
  initialState: initialValues,

  reducers: {
    setSelectedAssessment: (
      state,
      action: PayloadAction<Assessments | undefined>
    ) => {
      set(state, "selectedAssessment", action.payload);
    },
  },

  extraReducers(builder) {
    builder;
  },
});

export const { setSelectedAssessment } = assessmentsSlice.actions;

export default assessmentsSlice.reducer;
