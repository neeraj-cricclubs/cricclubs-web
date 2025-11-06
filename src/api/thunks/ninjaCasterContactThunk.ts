import { createAsyncThunk } from "@reduxjs/toolkit";
import { postApi } from "../ApiClient";
import { NinjaCasterContactFormValues } from "../../screens/NinjaCasterContactScreen/NinjaCasterContactScreen.interface";

export const submitNinjaCasterContactFormThunk = createAsyncThunk<
  any,
  { data: NinjaCasterContactFormValues }
>("submitNinjaCasterContactFormThunk", async ({ data }, thunkAPI) => {
  const response = await postApi("/contact/ninjacaster", data);

  return response?.data;
});
