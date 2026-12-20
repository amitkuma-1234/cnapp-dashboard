import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import seed from './data/dashboard.json'

const mapWidgets = (cats, fn) => cats.map((c) => ({ ...c, widgets: fn(c) }))

export const useStore = create(
  persist(
    (set) => ({
      categories: seed.categories,
      // cross icon on a widget
      removeWidget: (cid, wid) =>
        set((s) => ({ categories: mapWidgets(s.categories, (c) => c.id !== cid ? c.widgets : c.widgets.map((w) => (w.id === wid ? { ...w, active: false } : w))) })),
      // drawer "Confirm": checks = { widgetId: bool }, added = [{ id, cid, name, text }]
      applyChanges: (checks, added) =>
        set((s) => ({
          categories: mapWidgets(s.categories, (c) => [
            ...c.widgets.map((w) => (w.id in checks ? { ...w, active: checks[w.id] } : w)),
            ...added.filter((a) => a.cid === c.id).map((a) => ({ id: a.id, name: a.name, text: a.text, type: 'text', active: checks[a.id] !== false })),
          ]),
        })),
      reset: () => set({ categories: seed.categories }),
    }),
    { name: 'cnapp-dashboard-v1' }
  )
)
