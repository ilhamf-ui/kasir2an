import { create } from 'zustand'
import { persist } from 'zustand/middleware'

const useUIStore = create(
  persist(
    (set, get) => ({
      darkMode: false,
      sidebarCollapsed: false,
      toggleDarkMode: () => set({ darkMode: !get().darkMode }),
      toggleSidebar: () => set({ sidebarCollapsed: !get().sidebarCollapsed }),
      setSidebar: (val) => set({ sidebarCollapsed: val }),
    }),
    { name: 'pos-ui' }
  )
)

export default useUIStore
