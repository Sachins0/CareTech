// store/use-signoff-store.ts
// Lightweight Zustand store for pure UI state (which incident is currently open in the PIN modal).
// Remember:
// - Apollo Client owns SERVER data (CareHomes, YoungPersons, Incidents)
// - Zustand owns PURE UI state (modal visibility, selected items, sidebar filters)

import { create } from "zustand";

interface PendingIncident {
  id: string;
  title: string;
}

interface SignOffStore {
  pendingIncident: PendingIncident | null;
  openSignOff: (id: string, title: string) => void;
  closeSignOff: () => void;
}

export const useSignOffStore = create<SignOffStore>((set) => ({
  pendingIncident: null,

  // TODO (Task 1a): Use `set(...)` to store `{ pendingIncident: { id, title } }`
  openSignOff: (id, title) => {
   set({pendingIncident: {id, title}})
  },

  // TODO (Task 1b): Use `set(...)` to reset `pendingIncident` back to `null`
  closeSignOff: () => {
    set({pendingIncident : null})
  },
}));
