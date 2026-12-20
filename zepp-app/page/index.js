import { createWidget, widget, prop } from '@zos/ui'
import {
  setPageBrightTime,
  resetPageBrightTime,
  pauseDropWristScreenOff,
  resetDropWristScreenOff,
  setWakeUpRelaunch
} from '@zos/display'
import {
  Vibrator,
  VIBRATOR_SCENE_SHORT_STRONG,
  VIBRATOR_SCENE_DURATION,
  VIBRATOR_SCENE_NOTIFICATION
} from '@zos/sensor'
import { localStorage } from '@zos/storage'
import { BasePage } from '@zeppos/zml/base-page'
import {
  ACCENT_COLORS,
  ARROW_ASSETS,
  DEFAULT_SETTINGS,
  DEMO_STEPS
} from '../utils/constants'
import { LAYOUT } from './index.r.layout'

const SETTINGS_STORAGE_KEY = 'bandnav_settings_v1'

Page(
  BasePage({
    state: {
      settings: { ...DEFAULT_SETTINGS },
      nav: {
        active: false,
        maneuver: 'idle',
        distanceText: '--',
        distanceMeters: -1,
        street: 'Mở chỉ đường trên điện thoại',
        eta: '',
        remainingTime: '',
        remainingDist: ''
      },
      demoMode: false,
      demoIndex: 0,
      lastManeuverKey: '',
      vibratedBuckets: {},
      connected: false
    },

    onInit() {
      this.vibrator = new Vibrator()
      this.pollTimer = null
      this.demoTimer = null
      this.loadLocalSettings()
    },

    build() {
      this.applyDisplayPolicy()

      createWidget(widget.FILL_RECT, LAYOUT.bg)
      this.wTopArc = createWidget(widget.ARC, LAYOUT.topArcAccent)
      this.wStatus = createWidget(widget.TEXT, LAYOUT.statusBadge)
      this.wArrow = createWidget(widget.IMG, LAYOUT.arrowImg)
      this.wDistance = createWidget(widget.TEXT, LAYOUT.distanceText)
      this.wStreet = createWidget(widget.TEXT, LAYOUT.streetText)
      createWidget(widget.FILL_RECT, LAYOUT.divider)
      this.wRemaining = createWidget(widget.TEXT, LAYOUT.remainingText)
      this.wEta = createWidget(widget.TEXT, LAYOUT.etaText)
      this.wDemoBtn = createWidget(widget.BUTTON, {
        ...LAYOUT.demoButton,
        click_func: () => this.toggleDemoMode()
      })

      this.applyThemeToWidgets()
      this.renderNavState()
      this.fetchSettingsFromPhone()
      this.startPolling()
    },

    onCall(req) {
      if (!req || typeof req !== 'object') return
      if (req.type === 'SETTINGS_UPDATE' && req.data) {
        this.mergeSettings(req.data)
      } else if (req.type === 'NAV_PUSH' && req.data) {
        this.state.connected = true
        this.state.demoMode = false
        this.stopDemoTimer()
        this.handleNavUpdate(req.data)
      }
    },

    loadLocalSettings() {
      try {
        const raw = localStorage.getItem(SETTINGS_STORAGE_KEY)
        if (raw) {
          this.state.settings = { ...DEFAULT_SETTINGS, ...JSON.parse(raw) }
        }
      } catch (e) {
        this.state.settings = { ...DEFAULT_SETTINGS }
      }
    },

    mergeSettings(next) {
      this.state.settings = { ...this.state.settings, ...next }
      try {
        localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(this.state.settings))
      } catch (e) {}
      this.applyDisplayPolicy()
      this.applyThemeToWidgets()
      this.renderNavState()
    },

    applyDisplayPolicy() {
      if (this.state.settings.keepScreenOn) {
        setWakeUpRelaunch({ relaunch: true })
        setPageBrightTime({ brightTime: 600000 })
        pauseDropWristScreenOff({ duration: 600000 })
      } else {
        setWakeUpRelaunch({ relaunch: false })
        resetPageBrightTime()
        resetDropWristScreenOff()
      }
    },

    applyThemeToWidgets() {
      const accentHex = ACCENT_COLORS[this.state.settings.accentColor] || ACCENT_COLORS.emerald
      this.wTopArc.setProperty(prop.COLOR, accentHex)
      this.wDistance.setProperty(prop.COLOR, accentHex)
      this.wStreet.setProperty(prop.TEXT_SIZE, Number(this.state.settings.streetFontSize) || 30)
    },

    fetchSettingsFromPhone() {
      this.request({ method: 'GET_SETTINGS' })
        .then((res) => {
          if (res && res.settings) {
            this.mergeSettings(res.settings)
          }
        })
        .catch(() => {})
    },

    startPolling() {
      this.stopPolling()
      const interval = Math.max(700, Number(this.state.settings.pollIntervalMs) || 1000)
      this.pollOnce()
      this.pollTimer = setInterval(() => {
        if (!this.state.demoMode) {
          this.pollOnce()
        }
      }, interval)
    },

    stopPolling() {
      if (this.pollTimer) {
        clearInterval(this.pollTimer)
        this.pollTimer = null
      }
    },

    pollOnce() {
      this.request({ method: 'GET_NAV' })
        .then((res) => {
          if (!res) return
          if (res.connected === false) {
            this.state.connected = false
            this.wStatus.setProperty(prop.TEXT, 'Chưa mở app điện thoại')
            return
          }
          this.state.connected = true
          if (res.nav) {
            this.handleNavUpdate(res.nav)
          }
        })
        .catch(() => {
          this.state.connected = false
          this.wStatus.setProperty(prop.TEXT, 'Mất kết nối Zepp')
        })
    },

    handleNavUpdate(nav) {
      this.state.nav = {
        active: Boolean(nav.active),
        maneuver: nav.maneuver || 'straight',
        distanceText: nav.distanceText || '--',
        distanceMeters: typeof nav.distanceMeters === 'number' ? nav.distanceMeters : -1,
        street: nav.street || '',
        eta: nav.eta || '',
        remainingTime: nav.remainingTime || '',
        remainingDist: nav.remainingDist || ''
      }
      this.checkTurnVibration(this.state.nav)
      this.renderNavState()
    },

    checkTurnVibration(nav) {
      if (!nav.active || nav.distanceMeters < 0) return
      const key = `${nav.maneuver}|${nav.street}`
      if (key !== this.state.lastManeuverKey) {
        this.state.lastManeuverKey = key
        this.state.vibratedBuckets = {}
      }

      const d = nav.distanceMeters
      const s = this.state.settings
      if (s.vibrate50 && d <= 55 && !this.state.vibratedBuckets['50']) {
        this.state.vibratedBuckets['50'] = true
        this.triggerVibration(3)
      } else if (s.vibrate100 && d <= 110 && d > 55 && !this.state.vibratedBuckets['100']) {
        this.state.vibratedBuckets['100'] = true
        this.triggerVibration(2)
      } else if (s.vibrate200 && d <= 220 && d > 110 && !this.state.vibratedBuckets['200']) {
        this.state.vibratedBuckets['200'] = true
        this.triggerVibration(1)
      }
    },

    triggerVibration(pulses) {
      try {
        this.vibrator.stop()
        if (this.state.settings.vibrateLong) {
          this.vibrator.start({ mode: VIBRATOR_SCENE_DURATION })
          return
        }
        if (pulses >= 2) {
          this.vibrator.start({ mode: VIBRATOR_SCENE_NOTIFICATION })
        } else {
          this.vibrator.start({ mode: VIBRATOR_SCENE_SHORT_STRONG })
        }
      } catch (e) {}
    },

    renderNavState() {
      const nav = this.state.nav
      const s = this.state.settings

      if (!nav.active) {
        this.wStatus.setProperty(
          prop.TEXT,
          this.state.connected ? 'Đã kết nối • Đang chờ' : 'Đang chờ Google Maps'
        )
        this.wArrow.setProperty(prop.SRC, ARROW_ASSETS.idle)
        this.wDistance.setProperty(prop.TEXT, '--')
        this.wStreet.setProperty(prop.TEXT, 'Bắt đầu chỉ đường trên Google Maps')
        this.wRemaining.setProperty(prop.TEXT, '')
        this.wEta.setProperty(prop.TEXT, '')
        this.wDemoBtn.setProperty(prop.TEXT, this.state.demoMode ? 'Dừng thử' : 'Chạy thử')
        return
      }

      const arrowSrc = ARROW_ASSETS[nav.maneuver] || ARROW_ASSETS.straight
      this.wStatus.setProperty(prop.TEXT, this.state.demoMode ? 'CHẾ ĐỘ THỬ' : 'ĐANG DẪN ĐƯỜNG')
      this.wArrow.setProperty(prop.SRC, arrowSrc)
      this.wDistance.setProperty(prop.TEXT, nav.distanceText || '--')
      this.wStreet.setProperty(prop.TEXT, nav.street || 'Đi thẳng')

      if (s.showRemaining && (nav.remainingDist || nav.remainingTime)) {
        const parts = [nav.remainingTime, nav.remainingDist].filter(Boolean)
        this.wRemaining.setProperty(prop.TEXT, parts.join(' • '))
      } else {
        this.wRemaining.setProperty(prop.TEXT, '')
      }

      if (s.showEta && nav.eta) {
        this.wEta.setProperty(prop.TEXT, `Đến lúc ${nav.eta}`)
      } else {
        this.wEta.setProperty(prop.TEXT, '')
      }

      this.wDemoBtn.setProperty(prop.TEXT, this.state.demoMode ? 'Dừng thử' : 'Chạy thử')
    },

    toggleDemoMode() {
      if (this.state.demoMode) {
        this.state.demoMode = false
        this.stopDemoTimer()
        this.state.nav.active = false
        this.renderNavState()
        return
      }
      this.state.demoMode = true
      this.state.demoIndex = 0
      this.handleNavUpdate(DEMO_STEPS[0])
      this.demoTimer = setInterval(() => {
        this.state.demoIndex = (this.state.demoIndex + 1) % DEMO_STEPS.length
        this.handleNavUpdate(DEMO_STEPS[this.state.demoIndex])
      }, 3500)
    },

    stopDemoTimer() {
      if (this.demoTimer) {
        clearInterval(this.demoTimer)
        this.demoTimer = null
      }
    },

    onDestroy() {
      this.stopPolling()
      this.stopDemoTimer()
      try {
        this.vibrator.stop()
      } catch (e) {}
      resetPageBrightTime()
      resetDropWristScreenOff()
      setWakeUpRelaunch({ relaunch: false })
    }
  })
)
