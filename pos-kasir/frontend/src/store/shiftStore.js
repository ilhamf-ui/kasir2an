import { create } from 'zustand'
import { persist } from 'zustand/middleware'

const useShiftStore = create(
  persist(
    (set) => ({
      activeShift: null,
      setActiveShift: (shift) => set({ activeShift: shift }),
      clearShift: () => set({ activeShift: null }),
    }),
    { name: 'pos-shift' }
  )
)

export default useShiftStore
