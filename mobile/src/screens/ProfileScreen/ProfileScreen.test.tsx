import React from 'react';
import { fireEvent, render } from '@testing-library/react-native';
import { Provider } from 'react-redux';

import { createAppStore } from '../../store';
import { ThemeProvider } from '../../theme/ThemeProvider';
import { ProfileScreen } from './ProfileScreen';

describe('ProfileScreen', () => {
  it('renders theme selector, ad-free status and navigates to Purchase', () => {
    const baseState = createAppStore().getState();
    const store = createAppStore({
      credits: { ...baseState.credits, balance: 7, isAdFree: true },
    });
    const navigate = jest.fn();
    const navigation = { navigate } as unknown as NonNullable<
      React.ComponentProps<typeof ProfileScreen>['navigation']
    >;

    const { getByTestId, getByText } = render(
      <Provider store={store}>
        <ThemeProvider initialMode="light" persist={false}>
          <ProfileScreen navigation={navigation} />
        </ThemeProvider>
      </Provider>,
    );

    expect(getByTestId('screen-profile')).toBeTruthy();
    expect(getByTestId('profile-theme-card')).toBeTruthy();
    expect(getByText('Sans pub')).toBeTruthy();

    fireEvent.press(getByText('Sombre'));
    fireEvent.press(getByTestId('profile-purchase-button'));
    expect(navigate).toHaveBeenCalledWith('Purchase');
  });
});
