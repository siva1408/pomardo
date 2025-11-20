import { create } from 'zustand'

const useTimerStore = create((set, get) => ({
  // Timer state
  timeLeft: 25 * 60, // in seconds
  isRunning: false,
  isPaused: false,
  sessionType: 'work', // work, short_break, long_break
  pomodorosCompleted: 0,
  currentTaskId: null,
  currentSessionId: null,

  // Settings
  workDuration: 25 * 60,
  shortBreakDuration: 5 * 60,
  longBreakDuration: 15 * 60,
  longBreakInterval: 4,
  autoStartNextSession: false,

  // Actions
  setTimeLeft: (time) => set({ timeLeft: time }),

  startTimer: () => {
    set({ isRunning: true, isPaused: false })
  },

  pauseTimer: () => {
    set({ isPaused: true, isRunning: false })
  },

  resumeTimer: () => {
    set({ isPaused: false, isRunning: true })
  },

  resetTimer: () => {
    const { sessionType, workDuration, shortBreakDuration, longBreakDuration } = get()
    const durations = {
      work: workDuration,
      short_break: shortBreakDuration,
      long_break: longBreakDuration,
    }
    set({
      timeLeft: durations[sessionType],
      isRunning: false,
      isPaused: false,
    })
  },

  skipSession: () => {
    const { sessionType, pomodorosCompleted, longBreakInterval } = get()
    get().completeSession()
    get().nextSession()
  },

  completeSession: () => {
    const { sessionType } = get()
    if (sessionType === 'work') {
      set((state) => ({ pomodorosCompleted: state.pomodorosCompleted + 1 }))
    }
  },

  nextSession: () => {
    const { sessionType, pomodorosCompleted, longBreakInterval, workDuration, shortBreakDuration, longBreakDuration } = get()

    let nextType
    if (sessionType === 'work') {
      nextType = pomodorosCompleted % longBreakInterval === 0 ? 'long_break' : 'short_break'
    } else {
      nextType = 'work'
    }

    const durations = {
      work: workDuration,
      short_break: shortBreakDuration,
      long_break: longBreakDuration,
    }

    set({
      sessionType: nextType,
      timeLeft: durations[nextType],
      isRunning: false,
      isPaused: false,
      currentSessionId: null,
    })
  },

  setSessionType: (type) => {
    const { workDuration, shortBreakDuration, longBreakDuration } = get()
    const durations = {
      work: workDuration,
      short_break: shortBreakDuration,
      long_break: longBreakDuration,
    }
    set({
      sessionType: type,
      timeLeft: durations[type],
      isRunning: false,
      isPaused: false,
    })
  },

  setCurrentTask: (taskId) => set({ currentTaskId: taskId }),

  setCurrentSession: (sessionId) => set({ currentSessionId: sessionId }),

  updateSettings: (settings) => {
    set({
      workDuration: settings.workDuration * 60,
      shortBreakDuration: settings.shortBreakDuration * 60,
      longBreakDuration: settings.longBreakDuration * 60,
      longBreakInterval: settings.longBreakInterval,
      autoStartNextSession: settings.autoStartNextSession,
    })
  },

  tick: () => {
    const { timeLeft, isRunning } = get()
    if (isRunning && timeLeft > 0) {
      set({ timeLeft: timeLeft - 1 })
    }
  },
}))

export default useTimerStore
