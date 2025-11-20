import { create } from 'zustand'
import { persist } from 'zustand/middleware'

const useSettingsStore = create(
  persist(
    (set, get) => ({
      // Timer settings
      workDuration: 25,
      shortBreakDuration: 5,
      longBreakDuration: 15,
      longBreakInterval: 4,
      autoStartNextSession: false,

      // Distraction control
      autoPauseOnTabSwitch: true,
      idleDetectionMinutes: 5,
      breakOverlimitWarning: true,

      // UI settings
      theme: 'light', // light, dark, amoled, gradient
      accentColor: '#ef4444',
      soundPack: 'default',
      soundVolume: 0.5,
      wallpaper: null,
      timerStyle: 'circular', // circular or bar
      fontFamily: 'system',

      // Notifications
      notificationsEnabled: true,
      soundEnabled: true,

      // Focus mode
      focusMode: false,
      ambientSounds: {
        rain: false,
        wind: false,
        cafe: false,
        whiteNoise: false,
      },

      loading: false,
      error: null,

      // Fetch settings from backend
      fetchSettings: async () => {
        set({ loading: true, error: null })
        try {
          const response = await fetch('/api/user-settings')
          const settings = await response.json()
          set({ ...settings, loading: false })
        } catch (error) {
          set({ error: error.message, loading: false })
        }
      },

      // Update settings
      updateSettings: async (newSettings) => {
        set({ loading: true, error: null })
        try {
          const response = await fetch('/api/user-settings', {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(newSettings),
          })
          const settings = await response.json()
          set({ ...settings, loading: false })
        } catch (error) {
          set({ error: error.message, loading: false })
        }
      },

      // Quick setters
      setTheme: (theme) => {
        set({ theme })
        document.documentElement.classList.remove('light', 'dark', 'amoled', 'gradient')
        document.documentElement.classList.add(theme)
      },

      setAccentColor: (color) => set({ accentColor: color }),

      setSoundVolume: (volume) => set({ soundVolume: volume }),

      toggleFocusMode: () => set((state) => ({ focusMode: !state.focusMode })),

      setAmbientSound: (sound, enabled) =>
        set((state) => ({
          ambientSounds: {
            ...state.ambientSounds,
            [sound]: enabled,
          },
        })),

      resetToDefaults: () => {
        set({
          workDuration: 25,
          shortBreakDuration: 5,
          longBreakDuration: 15,
          longBreakInterval: 4,
          autoStartNextSession: false,
          autoPauseOnTabSwitch: true,
          idleDetectionMinutes: 5,
          breakOverlimitWarning: true,
          theme: 'light',
          accentColor: '#ef4444',
          soundPack: 'default',
          soundVolume: 0.5,
          timerStyle: 'circular',
          notificationsEnabled: true,
        })
      },
    }),
    {
      name: 'pomardo-settings',
      partialize: (state) => ({
        theme: state.theme,
        accentColor: state.accentColor,
        soundVolume: state.soundVolume,
        timerStyle: state.timerStyle,
      }),
    }
  )
)

export default useSettingsStore
