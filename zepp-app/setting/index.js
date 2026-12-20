import { DEFAULT_BRIDGE_URL, DEFAULT_SETTINGS } from '../utils/constants'

AppSettingsPage({
  state: {
    settings: { ...DEFAULT_SETTINGS },
    props: {}
  },

  loadSettings(props) {
    this.state.props = props
    const raw = props.settingsStorage.getItem('bandnav_settings')
    if (raw) {
      try {
        this.state.settings = { ...DEFAULT_SETTINGS, ...JSON.parse(raw) }
      } catch (e) {
        this.state.settings = { ...DEFAULT_SETTINGS }
      }
    }
  },

  saveSettings(patch) {
    this.state.settings = { ...this.state.settings, ...patch }
    this.state.props.settingsStorage.setItem(
      'bandnav_settings',
      JSON.stringify(this.state.settings)
    )
  },

  sendTestTurn(maneuver, distanceText, distanceMeters, street) {
    const payload = {
      active: true,
      maneuver,
      distanceText,
      distanceMeters,
      street,
      eta: '18:30',
      remainingTime: '8 phút',
      remainingDist: '2,4 km'
    }
    this.state.props.settingsStorage.setItem(
      'bandnav_test_push',
      JSON.stringify(payload)
    )
  },

  build(props) {
    this.loadSettings(props)
    const s = this.state.settings

    return Section(
      {
        style: {
          padding: '16px',
          backgroundColor: '#0f172a',
          color: '#f8fafc',
          minHeight: '100vh'
        }
      },
      [
        Text({
          paragraph: true,
          style: { fontSize: '20px', fontWeight: 'bold', marginBottom: '12px' }
        }, 'BandNav cho Amazfit Active 3 Premium'),

        TextInput({
          label: 'Địa chỉ Android Companion Bridge',
          value: s.bridgeUrl || DEFAULT_BRIDGE_URL,
          onChange: (val) => this.saveSettings({ bridgeUrl: val })
        }),

        Select({
          title: 'Màu nhấn hiển thị',
          value: s.accentColor,
          options: [
            { name: 'Xanh ngọc (Mặc định)', value: 'emerald' },
            { name: 'Xanh dương Cyan', value: 'cyan' },
            { name: 'Vàng hổ phách', value: 'amber' },
            { name: 'Cam nổi bật', value: 'orange' },
            { name: 'Trắng tinh khiết', value: 'white' }
          ],
          onChange: (val) => this.saveSettings({ accentColor: val })
        }),

        Slider({
          label: `Cỡ chữ tên đường (${s.streetFontSize}px)`,
          min: 22,
          max: 38,
          step: 2,
          value: Number(s.streetFontSize),
          onChange: (val) => this.saveSettings({ streetFontSize: val })
        }),

        Toggle({
          label: 'Giữ màn hình luôn sáng khi dẫn đường',
          value: Boolean(s.keepScreenOn),
          onChange: (val) => this.saveSettings({ keepScreenOn: val })
        }),

        Toggle({
          label: 'Hiển thị giờ đến dự kiến (ETA)',
          value: Boolean(s.showEta),
          onChange: (val) => this.saveSettings({ showEta: val })
        }),

        Toggle({
          label: 'Hiển thị thời gian & quãng đường còn lại',
          value: Boolean(s.showRemaining),
          onChange: (val) => this.saveSettings({ showRemaining: val })
        }),

        Toggle({
          label: 'Rung cảnh báo trước 200 m',
          value: Boolean(s.vibrate200),
          onChange: (val) => this.saveSettings({ vibrate200: val })
        }),

        Toggle({
          label: 'Rung cảnh báo trước 100 m',
          value: Boolean(s.vibrate100),
          onChange: (val) => this.saveSettings({ vibrate100: val })
        }),

        Toggle({
          label: 'Rung cảnh báo trước 50 m',
          value: Boolean(s.vibrate50),
          onChange: (val) => this.saveSettings({ vibrate50: val })
        }),

        Toggle({
          label: 'Dùng nhịp rung dài (600ms)',
          value: Boolean(s.vibrateLong),
          onChange: (val) => this.saveSettings({ vibrateLong: val })
        }),

        Button({
          label: 'Gửi thử: Rẽ phải 100 m lên đồng hồ',
          style: {
            marginTop: '16px',
            backgroundColor: '#10b981',
            color: '#ffffff',
            borderRadius: '8px'
          },
          onClick: () =>
            this.sendTestTurn('right', '100 m', 100, 'Rẽ phải vào đường Lê Lợi')
        })
      ]
    )
  }
})
