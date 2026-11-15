import React from 'react';
import { StyleSheet } from 'react-native';
import { render } from '@testing-library/react-native';

import { lightColors } from '../../../theme/tokens';
import { ScoreBar } from './ScoreBar';

describe('ScoreBar', () => {
  it('renders label, score, and percentage fill in safran when highlight or persienne when primary', () => {
    const { getByTestId } = render(
      <>
        <ScoreBar
          testID="score-top"
          label="5 impasse du Parc"
          score={86}
          variant="highlight"
        />
        <ScoreBar
          testID="score-second"
          label="12 rue des Lilas"
          score={74}
          variant="primary"
        />
      </>,
    );

    expect(getByTestId('score-top-label').props.children).toBe(
      '5 impasse du Parc',
    );
    expect(getByTestId('score-top-score').props.children).toBe(86);

    const topFillStyle = StyleSheet.flatten(
      getByTestId('score-top-fill').props.style,
    );
    expect(topFillStyle.width).toBe('86%');
    expect(topFillStyle.backgroundColor).toBe(lightColors.safran);

    const secondFillStyle = StyleSheet.flatten(
      getByTestId('score-second-fill').props.style,
    );
    expect(secondFillStyle.width).toBe('74%');
    expect(secondFillStyle.backgroundColor).toBe(lightColors.persienne);
  });
});
