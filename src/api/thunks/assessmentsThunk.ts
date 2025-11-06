import { createAsyncThunk } from "@reduxjs/toolkit";
import { VERSION_NO } from "../../utils/constants";
import { getApi, postApi } from "../ApiClient";
import { AssessmentSubmission } from "../../screens/Assessments/Assessments.interfaces";

export const getAssessmentsThunk = createAsyncThunk(
  "getAssessmentsThunk",
  async (data, thunkAPI) => {
    const authToken = (thunkAPI.getState() as any).login.user;

    const response = await getApi(
      `/assessments/getAssessments?v=${VERSION_NO}&X-Auth-Token=${authToken}`
    );

    return response?.data;
  }
);

export const getQuestionsThunk = createAsyncThunk<
  any,
  { clubId: number; assessmentQuizId: number }
>("getQuestionsThunk", async ({ assessmentQuizId, clubId }, thunkAPI) => {
  const authToken = (thunkAPI.getState() as any).login.user;

  const response = await getApi(
    `/assessments/getQuestions?v=${VERSION_NO}&X-Auth-Token=${authToken}&clubId=${clubId}&assessmentQuizId=${assessmentQuizId}`
  );

  return response?.data;
});

export const validateAssessmentsThunk = createAsyncThunk<
  any,
  { clubId: number; assessmentQuizId: number; data: AssessmentSubmission }
>(
  "validateAssessmentsThunk",
  async ({ assessmentQuizId, clubId, data }, thunkAPI) => {
    const authToken = (thunkAPI.getState() as any).login.user;

    const response = await postApi(
      `/assessments/validateAssessments?v=${VERSION_NO}&X-Auth-Token=${authToken}&clubId=${clubId}&assessmentQuizId=${assessmentQuizId}`,
      data
    );

    return response?.data;
  }
);

export const getUserAllResultsThunk = createAsyncThunk<
  any,
  { clubId: number; assessmentQuizId: number }
>("getUserAllResultsThunk", async ({ assessmentQuizId, clubId }, thunkAPI) => {
  const authToken = (thunkAPI.getState() as any).login.user;

  const response = await getApi(
    `/assessments/getUserAllResults?v=${VERSION_NO}&X-Auth-Token=${authToken}&clubId=${clubId}&assessmentQuizId=${assessmentQuizId}`
  );

  return response?.data;
});
