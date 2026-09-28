import React from 'react';
import { render, screen } from '@testing-library/react-native';
import { StatusPill } from './StatusPill';

describe('StatusPill', () => {
  it('renders the French label for each status', () => {
    render(<StatusPill status="to_visit" />);
    expect(screen.getByText('À visiter')).toBeTruthy();
  });

  it('renders the negotiating label', () => {
    render(<StatusPill status="negotiating" />);
    expect(screen.getByText('En négociation')).toBeTruthy();
  });
});
