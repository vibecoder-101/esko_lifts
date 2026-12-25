import { createContext, useContext } from 'react';

interface AdminActions {
  /** Runs a change and reports the result. Resolves to true when it worked. */
  run: (action: () => Promise<unknown>, done: string) => Promise<boolean>;
  busy: boolean;
}

export const AdminActionsContext = createContext<AdminActions | null>(null);

export function useAdminActions() {
  const actions = useContext(AdminActionsContext);
  if (!actions) throw new Error('useAdminActions must be used inside AdminPage');
  return actions;
}

export const inputClass =
  'w-full px-3.5 py-2.5 rounded-lg border border-slate-200 bg-white text-sm text-[#0B1F3B] outline-none focus:border-[#1E5EFF] focus:ring-2 focus:ring-[#1E5EFF]/15';

export const primaryButton =
  'inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-[#1E5EFF] hover:bg-[#0B1F3B] disabled:opacity-60 text-white text-sm font-semibold transition-colors cursor-pointer';

export const quietButton =
  'inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#F3F5F8] hover:bg-[#E3E9F3] text-xs font-semibold text-[#0B1F3B] transition-colors cursor-pointer';
