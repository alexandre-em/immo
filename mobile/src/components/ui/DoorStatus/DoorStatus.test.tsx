import React from 'react';
import { render } from '@testing-library/react-native';
import { DoorStatus, DoorIcon, resolveDoorAngle } from './DoorStatus';

describe('DoorStatus', () => {
  it('resolves angles properly from statuses and angles', () => {
    expect(resolveDoorAngle('to_visit')).toBe(0);
    expect(resolveDoorAngle('visited')).toBe(30);
    expect(resolveDoorAngle('negotiating')).toBe(60);
    expect(resolveDoorAngle('offered')).toBe(90);
    expect(resolveDoorAngle(0)).toBe(0);
    expect(resolveDoorAngle(30)).toBe(30);
    expect(resolveDoorAngle(60)).toBe(60);
    expect(resolveDoorAngle(90)).toBe(90);
    expect(resolveDoorAngle('abandoned')).toBe(0);
  });

  it('renders correctly with default label and icon', () => {
    const { getByText, getByLabelText } = render(
      <DoorStatus status="to_visit" testID="door-status-to-visit" />,
    );
    expect(getByText('À visiter')).toBeTruthy();
    expect(getByLabelText('Statut : À visiter')).toBeTruthy();
  });

  it('renders all four main statuses with labels', () => {
    const { getByText } = render(
      <>
        <DoorStatus status="to_visit" />
        <DoorStatus status="visited" />
        <DoorStatus status="negotiating" />
        <DoorStatus status="offered" />
      </>,
    );
    expect(getByText('À visiter')).toBeTruthy();
    expect(getByText('Visité')).toBeTruthy();
    expect(getByText('En négociation')).toBeTruthy();
    expect(getByText('Offre faite')).toBeTruthy();
  });

  it('hides label when showLabel is false', () => {
    const { queryByText } = render(
      <DoorStatus status="visited" showLabel={false} />,
    );
    expect(queryByText('Visité')).toBeNull();
  });

  it('renders standalone DoorIcon correctly', () => {
    const { getByTestId } = render(
      <DoorIcon angle={60} testID="door-icon-60" />,
    );
    expect(getByTestId('door-icon-60')).toBeTruthy();
  });
});
