import React from 'react';
import { render, screen } from '@testing-library/react-native';
import { SyncStatusBadge } from './SyncStatusBadge';

describe('SyncStatusBadge', () => {
  it('renders nothing for the common synced case', () => {
    const { toJSON } = render(<SyncStatusBadge status="synced" />);
    expect(toJSON()).toBeNull();
  });

  it('shows a label for a pending (not yet synced) property', () => {
    render(<SyncStatusBadge status="pending" />);
    expect(screen.getByText('Non synchronisé')).toBeTruthy();
  });

  it('shows a label for a property the backend rejected', () => {
    render(<SyncStatusBadge status="error" />);
    expect(screen.getByText('Erreur sync')).toBeTruthy();
  });
});
