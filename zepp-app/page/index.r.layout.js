import { align, text_style } from '@zos/ui'

export const SCREEN_W = 466
export const SCREEN_H = 466

export const LAYOUT = {
  bg: {
    x: 0,
    y: 0,
    w: SCREEN_W,
    h: SCREEN_H,
    color: 0x000000
  },
  topArcAccent: {
    center_x: 233,
    center_y: 233,
    radius: 226,
    start_angle: -145,
    end_angle: -35,
    line_width: 6,
    color: 0x10b981
  },
  statusBadge: {
    x: 113,
    y: 22,
    w: 240,
    h: 28,
    color: 0x94a3b8,
    text_size: 20,
    align_h: align.CENTER_H,
    align_v: align.CENTER_V,
    text: 'Đang chờ Google Maps'
  },
  arrowImg: {
    x: 163,
    y: 56,
    w: 140,
    h: 140,
    auto_scale: true,
    src: 'arrows/idle.png'
  },
  distanceText: {
    x: 43,
    y: 198,
    w: 380,
    h: 64,
    color: 0x10b981,
    text_size: 56,
    align_h: align.CENTER_H,
    align_v: align.CENTER_V,
    text: '--'
  },
  streetText: {
    x: 38,
    y: 266,
    w: 390,
    h: 76,
    color: 0xffffff,
    text_size: 30,
    align_h: align.CENTER_H,
    align_v: align.CENTER_V,
    text_style: text_style.WRAP,
    text: 'Mở chỉ đường trên điện thoại'
  },
  divider: {
    x: 93,
    y: 348,
    w: 280,
    h: 2,
    color: 0x1e293b
  },
  remainingText: {
    x: 53,
    y: 356,
    w: 360,
    h: 34,
    color: 0xcbd5e1,
    text_size: 24,
    align_h: align.CENTER_H,
    align_v: align.CENTER_V,
    text: ''
  },
  etaText: {
    x: 93,
    y: 390,
    w: 280,
    h: 30,
    color: 0x94a3b8,
    text_size: 22,
    align_h: align.CENTER_H,
    align_v: align.CENTER_V,
    text: ''
  },
  demoButton: {
    x: 158,
    y: 416,
    w: 150,
    h: 38,
    radius: 19,
    normal_color: 0x1e293b,
    press_color: 0x334155,
    color: 0xe2e8f0,
    text_size: 20,
    text: 'Chạy thử'
  }
}
