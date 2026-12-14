import { configureStore } from "@reduxjs/toolkit";
import uiReducer from "./slices/uiSlice";

/**
 * Redux store — add feature slices here as the application grows.
 * Example:
 *   import myFeatureReducer from "./slices/myFeature/myFeatureSlice";
 *   reducer: { ui, myFeature: myFeatureReducer }
 */
export const store = configureStore({
  reducer: {
    ui: uiReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
