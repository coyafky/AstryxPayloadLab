export function swipe(dx: number, dy: number, rtl: boolean) {
  return (rtl ? dx : -dx) >= 68 && Math.abs(dx) > Math.abs(dy) * 1.6
}
