import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { apiClient, type ApiResponse } from '../../services/apiClient';
import { CONFIG_ROUTES } from '../../services/apiRoutes';

// What the server says about itself before anyone signs in. Today that is one thing: whether
// this is the public demo, and if so its login (public on purpose, it is in the README).
export type AppConfig = {
  demoMode: boolean;
  demoLogin?: { email: string; password: string };
};

interface ConfigState {
  config: AppConfig;
}

const initialState: ConfigState = { config: { demoMode: false } };

export const fetchConfig = createAsyncThunk('config/fetch', async () => {
  const response = await apiClient.get<ApiResponse<'config', AppConfig>>(
    CONFIG_ROUTES.GET
  );
  return response[response.keyName];
});

const configSlice = createSlice({
  name: 'config',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    // A failed fetch leaves the normal (not demo) app, which is the safe default
    builder.addCase(fetchConfig.fulfilled, (state, action) => {
      state.config = action.payload;
    });
  },
});

export default configSlice.reducer;
