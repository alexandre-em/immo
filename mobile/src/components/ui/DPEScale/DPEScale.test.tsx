import React from 'react';
import { render } from '@testing-library/react-native';
import { DPEScale } from './DPEScale';
import { DPE_GRADES } from '../DPEBadge';

describe('DPEScale', () => {
  it('renders all grades in scale', () => {
    const { getByText, getByLabelText } = render(
      <DPEScale activeGrade="D" testID="dpe-scale" />,
    );
    expect(getByLabelText('Échelle DPE, classe sélectionnée : D')).toBeTruthy();
    DPE_GRADES.forEach(grade => {
      expect(getByText(grade)).toBeTruthy();
    });
  });

  it('renders full scale without active grade', () => {
    const { getByLabelText } = render(<DPEScale />);
    expect(getByLabelText('Échelle DPE complète de A à G')).toBeTruthy();
  });
});
