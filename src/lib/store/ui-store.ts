import { create } from 'zustand'
import { persist } from 'zustand/middleware'

interface UIState {
  isPrivacyMode: boolean
  togglePrivacyMode: () => void
}

export const useUIStore = create<UIState>()(
  persist(
    (set) => ({
      isPrivacyMode: true,
      togglePrivacyMode: () => set((state) => ({ isPrivacyMode: !state.isPrivacyMode })),
    }),
    {
      name: 'personal-os-ui-store',
    }
  )
)
