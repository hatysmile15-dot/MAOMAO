import { BaseSideService } from '@zeppos/zml/base-side'
import { DEFAULT_BRIDGE_URL, DEFAULT_SETTINGS } from '../utils/constants'

function readSettings() {
  const raw = settings.settingsStorage.getItem('bandnav_settings')
  if (!raw) return { ...DEFAULT_SETTINGS }
  try {
    return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) }
  } catch (e) {
    return { ...DEFAULT_SETTINGS }
  }
}

AppSideService(
  BaseSideService({
    onInit() {
      settings.settingsStorage.addListener('change', ({ key, newValue }) => {
        if (key === 'bandnav_settings' && newValue) {
          try {
            const parsed = JSON.parse(newValue)
            this.call({ type: 'SETTINGS_UPDATE', data: parsed })
          } catch (e) {}
        }
        if (key === 'bandnav_test_push' && newValue) {
          try {
            const nav = JSON.parse(newValue)
            this.call({ type: 'NAV_PUSH', data: nav })
          } catch (e) {}
        }
      })
    },

    onRequest(req, res) {
      if (req.method === 'GET_SETTINGS') {
        res(null, { settings: readSettings() })
        return
      }

      if (req.method === 'GET_NAV') {
        const cfg = readSettings()
        const url = (cfg.bridgeUrl || DEFAULT_BRIDGE_URL).trim()
        fetch({
          url,
          method: 'GET'
        })
          .then((httpRes) => {
            const body =
              typeof httpRes.body === 'string'
                ? JSON.parse(httpRes.body)
                : httpRes.body
            res(null, { connected: true, nav: body })
          })
          .catch(() => {
            res(null, { connected: false })
          })
      }
    },

    onRun() {},
    onDestroy() {}
  })
)
