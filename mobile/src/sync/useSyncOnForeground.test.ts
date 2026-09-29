import { AppState, AppStateStatus } from 'react-native';
import { renderHook } from '@testing-library/react-native';
import { useSyncOnForeground } from './useSyncOnForeground';
import { useAppStore } from '../store/useAppStore';

function mockAppState() {
  const remove = jest.fn();
  let registered: ((status: AppStateStatus) => void) | undefined;

  jest
    .spyOn(AppState, 'addEventListener')
    .mockImplementation((_event, listener) => {
      registered = listener as (status: AppStateStatus) => void;
      return { remove } as ReturnType<typeof AppState.addEventListener>;
    });

  return {
    remove,
    emit: (status: AppStateStatus) => registered?.(status),
  };
}

function mockDrainQueue() {
  const drainQueue = jest.fn().mockResolvedValue(undefined);
  jest.spyOn(useAppStore, 'getState').mockReturnValue({
    drainQueue,
  } as unknown as ReturnType<typeof useAppStore.getState>);
  return drainQueue;
}

afterEach(() => {
  jest.restoreAllMocks();
});

describe('useSyncOnForeground', () => {
  it('drains the queue once on mount', () => {
    mockAppState();
    const drainQueue = mockDrainQueue();

    renderHook(() => useSyncOnForeground());

    expect(drainQueue).toHaveBeenCalledTimes(1);
  });

  it('drains again when the app returns to active', () => {
    const appState = mockAppState();
    const drainQueue = mockDrainQueue();

    renderHook(() => useSyncOnForeground());
    drainQueue.mockClear();

    appState.emit('active');

    expect(drainQueue).toHaveBeenCalledTimes(1);
  });

  it('does not drain on a transition to background/inactive', () => {
    const appState = mockAppState();
    const drainQueue = mockDrainQueue();

    renderHook(() => useSyncOnForeground());
    drainQueue.mockClear();

    appState.emit('background');
    appState.emit('inactive');

    expect(drainQueue).not.toHaveBeenCalled();
  });

  it('removes the AppState subscription on unmount', () => {
    const appState = mockAppState();
    mockDrainQueue();

    const { unmount } = renderHook(() => useSyncOnForeground());
    unmount();

    expect(appState.remove).toHaveBeenCalledTimes(1);
  });
});
