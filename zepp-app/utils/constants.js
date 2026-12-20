export const DEFAULT_BRIDGE_URL = 'http://127.0.0.1:8765/nav'

export const ACCENT_COLORS = {
  emerald: 0x10b981,
  cyan: 0x06b6d4,
  amber: 0xf59e0b,
  orange: 0xf97316,
  white: 0xffffff
}

export const DEFAULT_SETTINGS = {
  bridgeUrl: DEFAULT_BRIDGE_URL,
  accentColor: 'emerald',
  streetFontSize: 30,
  showEta: true,
  showRemaining: true,
  keepScreenOn: true,
  vibrate200: true,
  vibrate100: true,
  vibrate50: true,
  vibrateLong: false,
  pollIntervalMs: 1000
}

export const ARROW_ASSETS = {
  straight: 'arrows/straight.png',
  left: 'arrows/left.png',
  right: 'arrows/right.png',
  slight_left: 'arrows/slight_left.png',
  slight_right: 'arrows/slight_right.png',
  sharp_left: 'arrows/sharp_left.png',
  sharp_right: 'arrows/sharp_right.png',
  uturn_left: 'arrows/uturn_left.png',
  uturn_right: 'arrows/uturn_right.png',
  roundabout_left: 'arrows/roundabout_left.png',
  roundabout_right: 'arrows/roundabout_right.png',
  merge: 'arrows/merge.png',
  arrive: 'arrows/arrive.png',
  idle: 'arrows/idle.png'
}

export const DEMO_STEPS = [
  {
    active: true,
    maneuver: 'right',
    distanceText: '180 m',
    distanceMeters: 180,
    street: 'Rẽ phải vào Nguyễn Huệ',
    eta: '18:24',
    remainingTime: '12 phút',
    remainingDist: '4,2 km'
  },
  {
    active: true,
    maneuver: 'roundabout_left',
    distanceText: '90 m',
    distanceMeters: 90,
    street: 'Vòng xuyến lối ra thứ 2',
    eta: '18:24',
    remainingTime: '10 phút',
    remainingDist: '3,6 km'
  },
  {
    active: true,
    maneuver: 'slight_left',
    distanceText: '45 m',
    distanceMeters: 45,
    street: 'Chếch trái vào Lê Lợi',
    eta: '18:23',
    remainingTime: '6 phút',
    remainingDist: '1,9 km'
  },
  {
    active: true,
    maneuver: 'uturn_left',
    distanceText: '120 m',
    distanceMeters: 120,
    street: 'Quay đầu tại Nam Kỳ Khởi Nghĩa',
    eta: '18:23',
    remainingTime: '3 phút',
    remainingDist: '850 m'
  },
  {
    active: true,
    maneuver: 'arrive',
    distanceText: '20 m',
    distanceMeters: 20,
    street: 'Điểm đến ở bên phải',
    eta: '18:22',
    remainingTime: '1 phút',
    remainingDist: '20 m'
  }
]
