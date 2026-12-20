import { PackSession } from '../src/ui/ev-system-explorer-v2/bms/PackSession'
import { WorkspaceCanMonitor } from '../src/ui/ev-system-explorer-v2/bms/BmsMonitor'
import { usePackSession } from '../src/ui/ev-system-explorer-v2/bms/usePackSession'
import type { BmsPage } from '../src/ui/ev-system-explorer-v2/bms/BmsNavigation'
import { afterEach, expect, it, vi } from 'vitest'
import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { createBmsStore } from '../src/simulator/bms/bmsStore'
import {
  BmsControls,
  BmsReadouts,
  BmsBalanceLesson,
  BmsRuntime,
} from '../src/ui/ev-system-explorer-v2/bms/BmsPanels'

afterEach(() => {
  cleanup()
  vi.useRealTimers()
})
function mount(page: BmsPage = 'overview') {
  const store = createBmsStore()
  store.play(false)
  render(
    <>
      <BmsControls store={store} page={page} />
      <BmsReadouts store={store} page={page} />
      {page === 'balance' && <BmsBalanceLesson store={store} />}
    </>,
  )
  return store
}
it('charge and discharge controls change signed real current and display eight parallel groups', () => {
  const store = mount('control')
  fireEvent.click(screen.getByRole('button', { name: 'Charge', exact: true }))
  fireEvent.click(screen.getByRole('button', { name: 'เดิน 1 s' }))
  expect(store.getSnapshot().simulation.currentA).toBe(-20)
  expect(screen.getAllByText('-20.00 A')[0]).toBeTruthy()
  expect(store.getSnapshot().simulation.battery.soc).toHaveLength(8)
  fireEvent.click(screen.getByRole('button', { name: 'Discharge', exact: true }))
  fireEvent.click(screen.getByRole('button', { name: 'เดิน 1 s' }))
  expect(screen.getAllByText('20.00 A')[0]).toBeTruthy()
})
it('OV waits for debounce, cuts charging, then recovers only after clearing and delay', () => {
  const store = mount('fault')
  fireEvent.click(screen.getByRole('button', { name: 'OV · G03', exact: true }))
  fireEvent.click(screen.getByRole('button', { name: 'เดิน 1 s' }))
  expect(store.getSnapshot().simulation.faults.OV.active).toBe(false)
  fireEvent.click(screen.getByRole('button', { name: 'เดิน 1 s' }))
  expect(screen.getByText('CHG · ตัดชาร์จ').dataset.enabled).toBe('false')
  expect(screen.getByText('DSG · อนุญาตจ่ายไฟ').dataset.enabled).toBe('true')
  expect(screen.getAllByText('0.00 A')[0]).toBeTruthy()
  fireEvent.click(screen.getByRole('button', { name: 'ยกเลิกค่าฉีดทดสอบ', exact: true }))
  expect(store.getSnapshot().simulation.faults.OV.active).toBe(true)
  fireEvent.click(screen.getByRole('button', { name: 'เดิน 1 s' }))
  expect(screen.getByText('CHG · อนุญาตชาร์จ').dataset.enabled).toBe('true')
  expect(store.getSnapshot().simulation.events.some((e) => e.action === 'recover')).toBe(true)
})
it('rejects an invalid threshold relationship without poisoning the simulator', () => {
  const store = mount('protection'),
    input = screen.getByRole('spinbutton', { name: 'OV คืนชาร์จ (V/กลุ่ม)' })
  fireEvent.change(input, { target: { value: '4.5' } })
  fireEvent.blur(input)
  expect(input.getAttribute('aria-invalid')).toBe('true')
  expect(store.getSnapshot().simulation.settings.ovRecoveryV).toBe(3.45)
  fireEvent.keyDown(input, { key: 'Escape' })
  expect((input as HTMLInputElement).value).toBe('3.45')
  fireEvent.change(input, { target: { value: '3.4' } })
  fireEvent.blur(input)
  expect(store.getSnapshot().simulation.settings.ovRecoveryV).toBe(3.4)
})
it('manual sensor injection changes the reading, not stored SOC, and supports per-cell selection', () => {
  const store = mount('fault'),
    before = [...store.getSnapshot().simulation.battery.soc]
  fireEvent.change(screen.getByRole('combobox', { name: 'เซลล์ทดสอบ BMS' }), {
    target: { value: '6' },
  })
  fireEvent.change(screen.getByRole('spinbutton', { name: 'แรงดันฉีดทดสอบ (V)' }), {
    target: { value: '4.1' },
  })
  fireEvent.click(screen.getByRole('button', { name: 'ใช้ค่าเซนเซอร์', exact: true }))
  expect(store.getSnapshot().simulation.injection.cell).toBe(6)
  expect(store.getSnapshot().simulation.battery.soc).toEqual(before)
  const row = screen.getAllByRole('row')[7]!
  expect(within(row).getByText('4.100')).toBeTruthy()
  expect(row.getAttribute('data-fault')).toBe('true')
})
it('balancing comparison calculates both methods from a controlled initial profile', () => {
  const store = mount('balance')
  fireEvent.click(screen.getByRole('button', { name: 'SOC ไม่เท่ากัน', exact: true }))
  expect(store.getSnapshot().running).toBe(false)
  expect(store.getSnapshot().simulation.settings.mode).toBe('idle')
  fireEvent.click(screen.getByRole('button', { name: 'Active', exact: true }))
  fireEvent.click(screen.getByRole('button', { name: 'เดิน 10 s' }))
  expect(store.getSnapshot().simulation.battery.transferredWh).toBeGreaterThan(0)
  fireEvent.click(
    screen.getByRole('button', {
      name: 'คำนวณเทียบ 10 นาที จาก SOC เริ่มต้นเดียวกัน',
      exact: true,
    }),
  )
  expect(screen.getByRole('heading', { name: 'Passive · LFP' })).toBeTruthy()
  expect(screen.getByRole('heading', { name: 'Active · LFP' })).toBeTruthy()
})
it('chemistry and capacity edits reset the lesson with compatible presets', () => {
  const store = mount()
  act(() => store.advance(10))
  fireEvent.change(screen.getByRole('combobox', { name: 'เคมี BMS' }), { target: { value: 'nmc' } })
  expect(store.getSnapshot().simulation.elapsed).toBe(0)
  expect(store.getSnapshot().simulation.settings.ovV).toBe(4.2)
  const ah = screen.getByRole('spinbutton', { name: 'ความจุต่อเซลล์ (Ah)' })
  fireEvent.change(ah, { target: { value: '5' } })
  fireEvent.blur(ah)
  expect(store.getSnapshot().simulation.settings.capacityAh).toBe(5)
  expect(store.getSnapshot().simulation.battery.capacityAh).toBe(10)
})
it('runtime runs only while BMS is visible, and removes its interval when leaving', () => {
  vi.useFakeTimers()
  const store = createBmsStore()
  store.play(true)
  const { rerender, unmount } = render(<BmsRuntime store={store} enabled />)
  act(() => vi.advanceTimersByTime(1000))
  expect(store.getSnapshot().simulation.elapsed).toBe(1)
  rerender(<BmsRuntime store={store} enabled={false} />)
  act(() => vi.advanceTimersByTime(2000))
  expect(store.getSnapshot().simulation.elapsed).toBe(1)
  rerender(<BmsRuntime store={store} enabled />)
  unmount()
  act(() => vi.advanceTimersByTime(1000))
  expect(store.getSnapshot().simulation.elapsed).toBe(1)
})
it('the Education CAN Monitor keeps the explorer pack and runs only one clock when switching screens', () => {
  vi.useFakeTimers()
  function ExplorerControls() {
    const store = usePackSession()
    return (
      <>
        <BmsRuntime enabled store={store} />
        <BmsControls page="control" store={store} />
      </>
    )
  }
  const view = render(
    <PackSession>
      <PackSession>
        <ExplorerControls />
      </PackSession>
    </PackSession>,
  )
  fireEvent.click(screen.getByRole('button', { name: 'Charge' }))
  fireEvent.click(screen.getByRole('button', { name: 'เดิน 1 s' }))
  view.rerender(
    <PackSession>
      <WorkspaceCanMonitor />
    </PackSession>,
  )
  expect(screen.getAllByText('0x280')).toHaveLength(2)
  expect(screen.getByText('1000')).toBeTruthy()
  fireEvent.click(screen.getByRole('button', { name: 'เดินเวลาต่อ' }))
  act(() => vi.advanceTimersByTime(1000))
  expect(screen.getAllByText('0x280')).toHaveLength(4)
  view.rerender(
    <PackSession>
      <PackSession>
        <ExplorerControls />
      </PackSession>
    </PackSession>,
  )
  act(() => vi.advanceTimersByTime(500))
  expect(screen.getByText('2.5 s')).toBeTruthy()
  expect(screen.getByRole('button', { name: 'Charge' }).getAttribute('aria-pressed')).toBe('true')
})
