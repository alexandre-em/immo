import React from 'react';
import { Animated, StyleSheet } from 'react-native';
import { fireEvent, render } from '@testing-library/react-native';

import { lightColors } from '../../../theme/tokens';
import {
  FloatingTabBar,
  TAB_GAP,
  TAB_ICON_SIZE,
  TAB_SLOT_MIN_WIDTH,
} from './FloatingTabBar';
import { Icon } from '../Icon';

describe('FloatingTabBar', () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('renders sliding pill with spring animation, keeps icon fixed-size and visible, and stacks label below active icon', () => {
    const springSpy = jest.spyOn(Animated, 'spring');
    const onTabPress = jest.fn();

    const { getByTestId, rerender, UNSAFE_getAllByType } = render(
      <FloatingTabBar
        testID="nav"
        activeTab="properties"
        onTabPress={onTabPress}
      />,
    );

    expect(getByTestId('nav-tab-properties-label').props.children).toBe(
      'Biens',
    );

    // Vérifie que le conteneur d'icône garde une taille fixe 24x24 (flexShrink: 0)
    const activeIconWrapStyle = StyleSheet.flatten(
      getByTestId('nav-tab-properties-icon-wrap').props.style,
    );
    expect(activeIconWrapStyle.width).toBe(TAB_ICON_SIZE);
    expect(activeIconWrapStyle.height).toBe(TAB_ICON_SIZE);
    expect(activeIconWrapStyle.flexShrink).toBe(0);

    // Vérifie la pilule glissante persienne
    const activePill = getByTestId('nav-active-pill');
    expect(activePill.props.style).toEqual(
      expect.objectContaining({
        backgroundColor: lightColors.persienne,
        width: TAB_SLOT_MIN_WIDTH,
      }),
    );

    // Vérifie l'espacement de la piste et des onglets
    const trackStyle = StyleSheet.flatten(getByTestId('nav-track').props.style);
    expect(trackStyle.gap).toBe(TAB_GAP);

    // Vérifie que toutes les icônes ont la même taille fixe (24px) et la bonne couleur
    const icons = UNSAFE_getAllByType(Icon);
    expect(icons).toHaveLength(4);
    expect(icons[0].props.color).toBe(lightColors.onPersienne);
    expect(icons[1].props.color).toBe(lightColors.muted);
    icons.forEach(icon => {
      expect(icon.props.size).toBe(TAB_ICON_SIZE);
    });

    const profileTab = getByTestId('nav-tab-profile');
    expect(profileTab.props.accessibilityLabel).toBe('Profil');
    expect(profileTab.props.accessibilityState).toEqual({ selected: false });

    fireEvent.press(profileTab);
    expect(onTabPress).toHaveBeenCalledWith('profile');

    springSpy.mockClear();

    // Passage du 1er onglet ('properties', index 0) au dernier ('profile', index 3) via spring fluide
    rerender(
      <FloatingTabBar
        testID="nav"
        activeTab="profile"
        onTabPress={onTabPress}
      />,
    );

    expect(springSpy).toHaveBeenCalledWith(
      expect.any(Object),
      expect.objectContaining({
        toValue: 3,
        useNativeDriver: false,
      }),
    );
    expect(getByTestId('nav-tab-profile').props.accessibilityState).toEqual({
      selected: true,
    });
  });

  it('adapts slotWidth and tab buttons to narrow screen widths without overflowing', () => {
    const { getByTestId } = render(
      <FloatingTabBar
        testID="nav"
        activeTab="compare"
        onTabPress={jest.fn()}
      />,
    );

    const track = getByTestId('nav-track');
    fireEvent(track, 'layout', {
      nativeEvent: { layout: { width: 312, height: 52 } },
    });

    const expectedSlotWidth = (312 - 3 * TAB_GAP) / 4;
    const activePillStyle = StyleSheet.flatten(
      getByTestId('nav-active-pill').props.style,
    );
    expect(activePillStyle.width).toBe(expectedSlotWidth);

    const tabStyle = StyleSheet.flatten(
      getByTestId('nav-tab-profile').props.style,
    );
    expect(tabStyle.minWidth).toBe(0);
  });
});
