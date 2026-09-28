import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react-native';
import { RankControls } from './RankControls';

describe('RankControls', () => {
  it('shows the current rank', () => {
    render(<RankControls rank={3} onUp={jest.fn()} onDown={jest.fn()} />);
    expect(screen.getByText('3')).toBeTruthy();
  });

  it('calls onUp / onDown exactly once per tap', () => {
    const onUp = jest.fn();
    const onDown = jest.fn();
    render(<RankControls rank={1} onUp={onUp} onDown={onDown} />);

    fireEvent.press(screen.getByLabelText('Monter'));
    fireEvent.press(screen.getByLabelText('Descendre'));
    fireEvent.press(screen.getByLabelText('Descendre'));

    expect(onUp).toHaveBeenCalledTimes(1);
    expect(onDown).toHaveBeenCalledTimes(2);
  });
});
