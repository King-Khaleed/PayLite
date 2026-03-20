import type { Session, User } from "@supabase/supabase-js";
import { create } from "zustand";

// ─── Types ────────────────────────────────────────────────────────────────────

export type TransactionType = "airtime" | "data" | "wallet_fund";
export type TransactionStatus = "pending" | "delivered" | "failed";

export interface Transaction {
  id: string;
  user_id: string;
  type: TransactionType;
  status: TransactionStatus;
  amount: number;
  phone: string;
  network: string | null;
  variation_code: string | null;
  vtpass_request_id: string | null;
  vtpass_transaction_id: string | null;
  paystack_reference: string | null;
  metadata: Record<string, unknown> | null;
  created_at: string;
  updated_at: string;
}

export interface Wallet {
  id: string;
  user_id: string;
  balance: number;
  updated_at: string;
}

export interface Profile {
  id: string;
  full_name: string;
  phone: string;
  created_at: string;
}

// ─── Store Shape ──────────────────────────────────────────────────────────────

interface AppState {
  // Auth
  session: Session | null;
  user: User | null;
  profile: Profile | null;
  isAuthLoading: boolean;

  // Wallet
  wallet: Wallet | null;
  isWalletLoading: boolean;

  // Transactions
  transactions: Transaction[];
  transactionsPage: number;
  hasMoreTransactions: boolean;
  isTransactionsLoading: boolean;

  // UI
  isAppReady: boolean;

  // Auth actions
  setSession: (session: Session | null) => void;
  setProfile: (profile: Profile | null) => void;
  setAuthLoading: (val: boolean) => void;

  // Wallet actions
  setWallet: (wallet: Wallet | null) => void;
  setWalletLoading: (val: boolean) => void;
  updateBalance: (newBalance: number) => void;

  // Transaction actions
  setTransactions: (txs: Transaction[]) => void;
  appendTransactions: (txs: Transaction[]) => void;
  prependTransaction: (tx: Transaction) => void;
  updateTransaction: (id: string, updates: Partial<Transaction>) => void;
  setTransactionsPage: (page: number) => void;
  setHasMoreTransactions: (val: boolean) => void;
  setTransactionsLoading: (val: boolean) => void;

  // App actions
  setAppReady: (val: boolean) => void;
  clearAll: () => void; // Called on logout
}

// ─── Initial State ────────────────────────────────────────────────────────────

const initialState = {
  session: null,
  user: null,
  profile: null,
  isAuthLoading: true,
  wallet: null,
  isWalletLoading: false,
  transactions: [],
  transactionsPage: 0,
  hasMoreTransactions: true,
  isTransactionsLoading: false,
  isAppReady: false,
};

// ─── Store ────────────────────────────────────────────────────────────────────

export const useAppStore = create<AppState>((set) => ({
  ...initialState,

  // Auth
  setSession: (session) => set({ session, user: session?.user ?? null }),
  setProfile: (profile) => set({ profile }),
  setAuthLoading: (val) => set({ isAuthLoading: val }),

  // Wallet
  setWallet: (wallet) => set({ wallet }),
  setWalletLoading: (val) => set({ isWalletLoading: val }),
  updateBalance: (newBalance) =>
    set((state) => ({
      wallet: state.wallet ? { ...state.wallet, balance: newBalance } : null,
    })),

  // Transactions
  setTransactions: (txs) => set({ transactions: txs }),
  appendTransactions: (txs) =>
    set((state) => ({ transactions: [...state.transactions, ...txs] })),
  prependTransaction: (tx) =>
    set((state) => ({ transactions: [tx, ...state.transactions] })),
  updateTransaction: (id, updates) =>
    set((state) => ({
      transactions: state.transactions.map((tx) =>
        tx.id === id ? { ...tx, ...updates } : tx,
      ),
    })),
  setTransactionsPage: (page) => set({ transactionsPage: page }),
  setHasMoreTransactions: (val) => set({ hasMoreTransactions: val }),
  setTransactionsLoading: (val) => set({ isTransactionsLoading: val }),

  // App
  setAppReady: (val) => set({ isAppReady: val }),
  clearAll: () =>
    set({ ...initialState, isAuthLoading: false, isAppReady: true }),
}));
