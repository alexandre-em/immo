import { combineReducers, configureStore } from '@reduxjs/toolkit';

import { creditsReducer } from './slices/creditsSlice';
import { marketReducer } from './slices/marketSlice';
import { propertiesReducer } from './slices/propertiesSlice';

const rootReducer = combineReducers({
  properties: propertiesReducer,
  credits: creditsReducer,
  market: marketReducer,
});

export type RootState = ReturnType<typeof rootReducer>;

export function createAppStore(preloadedState?: Partial<RootState>) {
  return configureStore({
    reducer: rootReducer,
    preloadedState,
  });
}

export const store = createAppStore();

export type AppStore = ReturnType<typeof createAppStore>;
export type AppDispatch = AppStore['dispatch'];
