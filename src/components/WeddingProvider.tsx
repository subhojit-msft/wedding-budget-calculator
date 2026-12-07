"use client";

import { createContext, useCallback, useContext, useMemo, useRef, useState, type ReactNode } from "react";
import {
  SAMPLE_APPROVAL,
  SAMPLE_EXPENSES,
  SAMPLE_INPUTS,
  SAMPLE_MEMBERS,
  SAMPLE_PROFILE,
  type EstimateInputs,
  type Expense,
  type FamilyMember,
  type Role,
  type WeddingProfile,
} from "@/lib/sample-data";
import { computeEstimate, type CategoryAmounts, type Estimate } from "@/lib/estimate";
import { formatDate } from "@/lib/format";

export interface Approval {
  budget: CategoryAmounts;
  total: number;
  approvedBy: string;
  approvedOn: string;
}

interface WeddingState {
  profile: WeddingProfile;
  setProfile: (p: WeddingProfile) => void;
  inputs: EstimateInputs;
  setInputs: (update: (prev: EstimateInputs) => EstimateInputs) => void;
  estimate: Estimate;
  approval: Approval | null;
  approve: () => void;
  unlock: () => void;
  /** Approved budget if available, otherwise the live estimate. */
  budget: CategoryAmounts;
  budgetTotal: number;
  expenses: Expense[];
  saveExpense: (e: Expense) => void;
  deleteExpense: (id: string) => void;
  members: FamilyMember[];
  role: Role;
  setRole: (r: Role) => void;
  toast: string | null;
  showToast: (msg: string) => void;
}

const WeddingContext = createContext<WeddingState | null>(null);

function initialApproval(): Approval | null {
  if (!SAMPLE_APPROVAL.approved) return null;
  const est = computeEstimate(SAMPLE_INPUTS, SAMPLE_PROFILE.area);
  return {
    budget: est.byCategory,
    total: est.total,
    approvedBy: SAMPLE_APPROVAL.approvedBy,
    approvedOn: SAMPLE_APPROVAL.approvedOn,
  };
}

export function WeddingProvider({ children }: { children: ReactNode }) {
  const [profile, setProfile] = useState(SAMPLE_PROFILE);
  const [inputs, setInputsState] = useState(SAMPLE_INPUTS);
  const [approval, setApproval] = useState<Approval | null>(initialApproval);
  const [expenses, setExpenses] = useState(SAMPLE_EXPENSES);
  const [members] = useState(SAMPLE_MEMBERS);
  const [role, setRole] = useState<Role>("owner");
  const [toast, setToast] = useState<string | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const estimate = useMemo(() => computeEstimate(inputs, profile.area), [inputs, profile.area]);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 2800);
  }, []);

  const setInputs = useCallback((update: (prev: EstimateInputs) => EstimateInputs) => {
    setInputsState(update);
  }, []);

  const approve = useCallback(() => {
    const now = new Date();
    const iso = `${now.getFullYear()}-${now.getMonth() + 1}-${now.getDate()}`;
    const owner = members.find((m) => m.role === "owner");
    setApproval({
      budget: estimate.byCategory,
      total: estimate.total,
      approvedBy: owner?.name ?? "Owner",
      approvedOn: formatDate(iso),
    });
  }, [estimate, members]);

  const unlock = useCallback(() => setApproval(null), []);

  const saveExpense = useCallback((expense: Expense) => {
    setExpenses((prev) =>
      prev.some((e) => e.id === expense.id)
        ? prev.map((e) => (e.id === expense.id ? expense : e))
        : [expense, ...prev],
    );
  }, []);

  const deleteExpense = useCallback((id: string) => {
    setExpenses((prev) => prev.filter((e) => e.id !== id));
  }, []);

  const value: WeddingState = {
    profile,
    setProfile,
    inputs,
    setInputs,
    estimate,
    approval,
    approve,
    unlock,
    budget: approval?.budget ?? estimate.byCategory,
    budgetTotal: approval?.total ?? estimate.total,
    expenses,
    saveExpense,
    deleteExpense,
    members,
    role,
    setRole,
    toast,
    showToast,
  };

  return (
    <WeddingContext.Provider value={value}>
      {children}
      {toast && (
        <div
          role="status"
          className="fixed inset-x-0 bottom-24 z-50 mx-auto w-fit max-w-[90%] rounded-full bg-maroon-900 px-5 py-3 text-center text-sm font-medium text-cream shadow-lg"
        >
          {toast}
        </div>
      )}
    </WeddingContext.Provider>
  );
}

export function useWedding(): WeddingState {
  const ctx = useContext(WeddingContext);
  if (!ctx) throw new Error("useWedding must be used inside WeddingProvider");
  return ctx;
}
