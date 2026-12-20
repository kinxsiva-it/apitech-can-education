import { afterEach, expect, it } from 'vitest'
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { createControllerStore } from '../src/simulator/motor/controllerLesson'
import { ControllerControls, ControllerReadouts } from '../src/ui/ev-system-explorer-v2/controller/ControllerPanels'
afterEach(cleanup)
function mount() {
  const store = createControllerStore(); store.play(false)
  render(<><ControllerControls store={store} /><ControllerReadouts store={store} /></>); return store
}
it('shows both waveform references with equal RMS, Hall and six-step table', () => {
  mount()
  expect(screen.getByRole('img', { name: 'กราฟกระแส U V W Square Wave / Six-step' })).toBeTruthy()
  expect(screen.getByRole('img', { name: 'กราฟกระแส U V W Sine Wave' })).toBeTruthy()
  expect(screen.getAllByText('10.00 A')).toHaveLength(2)
  expect(screen.getAllByText('30.00 W')).toHaveLength(2)
  expect(screen.getByText('Hall 001')).toBeTruthy()
  expect(document.querySelectorAll('tr[aria-current=step]')).toHaveLength(1)
})
it('electrical step freezes playback and moves the shared Hall / current state', () => {
  const store = mount()
  fireEvent.click(screen.getByRole('button', { name: 'เดิน 60° ไฟฟ้า' }))
  expect(store.getSnapshot().running).toBe(false)
  expect(screen.getByText('Hall 101')).toBeTruthy()
  expect(screen.getByText('θe 60.0°')).toBeTruthy()
  fireEvent.click(screen.getByRole('button', { name: '▶ เล่น Controller' }))
  expect(store.getSnapshot().running).toBe(true)
})
it('valid inputs alter displayed calculations and invalid values preserve last valid settings', () => {
  const store = mount(), field = screen.getByRole('spinbutton', { name: 'คำสั่งคันเร่ง (%)' })
  fireEvent.change(field, { target: { value: '50' } }); fireEvent.blur(field)
  expect(screen.getByText('150 RPM')).toBeTruthy()
  expect(screen.getAllByText('5.00 A')).toHaveLength(2)
  fireEvent.change(field, { target: { value: '-2' } }); fireEvent.blur(field)
  expect(screen.getByRole('alert')).toBeTruthy(); expect(store.getSnapshot().settings.throttlePercent).toBe(50)
  fireEvent.keyDown(field, { key: 'Escape' }); expect((field as HTMLInputElement).value).toBe('50')
})
it('modulation zero removes phase current commands and resetting restores defaults', () => {
  const store = mount()
  act(() => store.configure({ ...store.getSnapshot().settings, modulation: 0 }))
  expect(screen.getAllByText('0.00 A')).toHaveLength(4)
  fireEvent.click(screen.getByRole('button', { name: 'คืนค่า Controller' }))
  expect(store.getSnapshot().settings.modulation).toBe(.75)
})
