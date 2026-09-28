import React from 'react';
import { render, screen } from '@testing-library/react-native';
import { BudgetBadge } from './BudgetBadge';

describe('BudgetBadge', () => {
  it('renders nothing when no max budget is set for the transaction', () => {
    render(<BudgetBadge price={200000} budget={{}} transaction="buy" />);
    expect(screen.queryByText(/budget/)).toBeNull();
  });

  it('shows the over-budget message with the overage percentage', () => {
    render(
      <BudgetBadge
        price={220000}
        budget={{ maxBuy: 200000 }}
        transaction="buy"
      />,
    );
    expect(screen.getByText('+10% vs budget max')).toBeTruthy();
  });

  it('shows "Sous budget" when at or under the ideal', () => {
    render(
      <BudgetBadge
        price={180000}
        budget={{ idealBuy: 200000, maxBuy: 250000 }}
        transaction="buy"
      />,
    );
    expect(screen.getByText('Sous budget')).toBeTruthy();
  });
});
