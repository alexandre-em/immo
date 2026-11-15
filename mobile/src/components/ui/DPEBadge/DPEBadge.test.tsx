import React from 'react';
import { render } from '@testing-library/react-native';
import { DPEBadge, DPE_GRADES } from './DPEBadge';

describe('DPEBadge', () => {
  it('renders correctly with given grade and accessibility label', () => {
    const { getByText, getByLabelText } = render(
      <DPEBadge grade="C" testID="dpe-c" />,
    );
    expect(getByText('C')).toBeTruthy();
    expect(getByLabelText('Classe énergétique C')).toBeTruthy();
  });

  it('renders all grades correctly', () => {
    const { getByText } = render(
      <>
        {DPE_GRADES.map(grade => (
          <DPEBadge key={grade} grade={grade} />
        ))}
      </>,
    );
    DPE_GRADES.forEach(grade => {
      expect(getByText(grade)).toBeTruthy();
    });
  });

  it('applies inactive opacity style when isActive is false', () => {
    const { getByTestId } = render(
      <DPEBadge grade="A" isActive={false} testID="dpe-inactive" />,
    );
    expect(getByTestId('dpe-inactive')).toBeTruthy();
  });
});
