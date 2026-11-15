import React from 'react';
import { fireEvent, render } from '@testing-library/react-native';

import { lightColors } from '../../../theme/tokens';
import { Tabs, type TabItem } from './Tabs';

const ITEMS: readonly TabItem[] = [
  { key: 'summary', label: 'Résumé' },
  { key: 'documents', label: 'Documents' },
  { key: 'finances', label: 'Finances' },
  { key: 'negotiation', label: 'Négociation', accent: true },
];

describe('Tabs', () => {
  it('highlights active tab with safran underline, styles accent tab with persienne, and calls onSelect', () => {
    const onSelect = jest.fn();
    const { getByTestId } = render(
      <Tabs
        testID="detail-tabs"
        items={ITEMS}
        activeKey="documents"
        onSelect={onSelect}
      />,
    );

    const activeTab = getByTestId('detail-tabs-item-documents');
    expect(activeTab.props.accessibilityState).toEqual({ selected: true });
    expect(activeTab.props.style).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          borderBottomColor: lightColors.safran,
        }),
      ]),
    );

    const negotiationLabel = getByTestId('detail-tabs-item-negotiation-label');
    expect(negotiationLabel.props.style).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          color: lightColors.persienne,
          fontWeight: '700',
        }),
      ]),
    );

    fireEvent.press(getByTestId('detail-tabs-item-finances'));
    expect(onSelect).toHaveBeenCalledWith('finances');
  });
});
