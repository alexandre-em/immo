import { apiClient } from './client';

export interface BalanceResponse {
  userId: string;
  balance: number;
}

export function getBalance(): Promise<BalanceResponse> {
  return apiClient.get<BalanceResponse>('/credits/balance');
}

export function grantCredits(input: {
  amount: number;
  referenceId?: string;
  reason?: 'grant' | 'purchase' | 'ad_reward';
}): Promise<BalanceResponse> {
  return apiClient.post<BalanceResponse>('/credits/grant', input);
}

export function debitCredits(input: {
  amount: number;
  referenceId?: string;
}): Promise<BalanceResponse> {
  return apiClient.post<BalanceResponse>('/credits/debit', input);
}
