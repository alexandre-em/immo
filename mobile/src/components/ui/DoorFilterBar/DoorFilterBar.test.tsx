import React from 'react';
import { fireEvent, render } from '@testing-library/react-native';
import { DoorFilterBar } from './DoorFilterBar';
import { lightColors } from '../../../theme/tokens';

describe('DoorFilterBar (V2)', () => {
  const sampleCounts = {
    to_visit: 2,
    visited: 3,
    negotiating: 1,
    offered: 0,
  };

  it('renders all 4 architectural door columns with counts and French labels', () => {
    const { getByTestId, getByText } = render(
      <DoorFilterBar counts={sampleCounts} />,
    );

    expect(getByText('À visiter')).toBeTruthy();
    expect(getByText('Visité')).toBeTruthy();
    expect(getByText('Négociation')).toBeTruthy();
    expect(getByText('Offre')).toBeTruthy();

    expect(getByTestId('door-filter-count-to_visit').props.children).toBe(2);
    expect(getByTestId('door-filter-count-visited').props.children).toBe(3);
    expect(getByTestId('door-filter-count-negotiating').props.children).toBe(1);
    expect(getByTestId('door-filter-count-offered').props.children).toBe(0);
  });

  it('uses ardoise color for non-zero counts and muted color for zero counts', () => {
    const { getByTestId } = render(<DoorFilterBar counts={sampleCounts} />);

    const visitedCount = getByTestId('door-filter-count-visited');
    expect(visitedCount.props.style).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ color: lightColors.ardoise }),
      ]),
    );

    const offeredCount = getByTestId('door-filter-count-offered');
    expect(offeredCount.props.style).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ color: lightColors.muted }),
      ]),
    );
  });

  it('toggles stage selection when pressing columns', () => {
    const onSelectStage = jest.fn();
    const { getByTestId, rerender } = render(
      <DoorFilterBar
        counts={sampleCounts}
        selectedStage={null}
        onSelectStage={onSelectStage}
      />,
    );

    fireEvent.press(getByTestId('door-filter-col-visited'));
    expect(onSelectStage).toHaveBeenCalledWith('visited');

    rerender(
      <DoorFilterBar
        counts={sampleCounts}
        selectedStage="visited"
        onSelectStage={onSelectStage}
      />,
    );

    const visitedCol = getByTestId('door-filter-col-visited');
    expect(visitedCol.props.accessibilityState).toEqual({ selected: true });

    fireEvent.press(visitedCol);
    expect(onSelectStage).toHaveBeenCalledWith(null);
  });
});
