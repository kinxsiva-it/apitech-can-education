import { useState } from 'react'
import { afterEach, expect, it } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useBatteryLibrary } from '../src/ui/ev-system-explorer-v2/battery-library/BatteryLibrary'

const Scene = (props: {
  display: string
  selected: string
  form: string
  view: string
  state: { heatWh: number; transferredWh: number; soc: number[] }
  pack: { series: number; parallel: number }
  cellState: { soc: number }
}) => (
  <div
    data-testid="battery-scene"
    data-display={props.display}
    data-selected={props.selected}
    data-form={props.form}
    data-view={props.view}
    data-heat={props.state.heatWh}
    data-transferred={props.state.transferredWh}
    data-soc={JSON.stringify(props.state.soc)}
    data-pack={JSON.stringify(props.pack)}
    data-cell-soc={props.cellState?.soc}
  />
)
afterEach(cleanup)
function Harness() {
  const [studying, setStudying] = useState(true)
  const lab = useBatteryLibrary(true, studying, setStudying)!
  return (
    <>
      {lab.tabs}
      {lab.overlay}
      {lab.scene && <Scene {...lab.scene} />}
      {lab.main}
      {lab.sidebar}
    </>
  )
}
const mount = () => render(<Harness />)
it('opens nine teaching examples and switches chemistry, form and section without losing semantics', async () => {
  mount()
  await screen.findByTestId('battery-scene')
  expect(
    screen.getByRole('region', { name: 'รายการประเภทแบตเตอรี่' }).querySelectorAll('button').length,
  ).toBe(9)
  await userEvent.click(screen.getByRole('button', { name: /02 \/ Lithium-ion.*NMC/ }))
  expect(screen.getByTestId('battery-scene').dataset.selected).toBe('nmc')
  await userEvent.click(screen.getByRole('button', { name: 'แบบซอง' }))
  await userEvent.click(screen.getByRole('button', { name: 'แยกชั้นวัสดุ' }))
  expect(screen.getByTestId('battery-scene').dataset.form).toBe('pouch')
  expect(screen.getByTestId('battery-scene').dataset.view).toBe('exploded')
  await userEvent.click(screen.getByRole('button', { name: 'ขั้วบวก' }))
  expect(screen.getByText('วัสดุในตัวอย่าง: Lithium nickel manganese cobalt oxide')).toBeTruthy()
})

it('compares NMC/LFP energy at equal editable Ah without implying form factor defines chemistry', async () => {
  mount()
  await screen.findByTestId('battery-scene')
  await userEvent.click(screen.getByRole('button', { name: /04 เปรียบเทียบ NMC/ }))
  expect(screen.getByTestId('battery-scene').dataset.display).toBe('compare')
  fireEvent.change(screen.getByRole('spinbutton', { name: 'ความจุเซลล์ที่ใช้เทียบ (Ah)' }), {
    target: { value: '10' },
  })
  expect(screen.getByText('37.00 Wh/เซลล์')).toBeTruthy()
  expect(screen.getByText('32.00 Wh/เซลล์')).toBeTruthy()
})

it('calculates slide pack examples, applies integer planning, and keeps last valid inputs', async () => {
  mount()
  await screen.findByTestId('battery-scene')
  await userEvent.click(screen.getByRole('button', { name: /06 คำนวณการแพ็กเซลล์/ }))
  await userEvent.click(screen.getByRole('button', { name: 'เปิดโจทย์เดิมจากบทเรียน' }))
  expect(screen.getByText(/3179\.52/)).toBeTruthy()
  const series = screen.getByRole('spinbutton', {
    name: 'จำนวนอนุกรม S',
  }) as HTMLInputElement
  fireEvent.change(series, { target: { value: '2.5' } })
  expect(screen.getByRole('alert')).toBeTruthy()
  expect(JSON.parse(screen.getByTestId('battery-scene').dataset.pack!).series).toBe(23)
  fireEvent.blur(series)
  expect(series.value).toBe('23')
  await userEvent.click(screen.getByRole('button', { name: /2S2P · 3.6 V/ }))
  expect(screen.getByText(/48\.96/)).toBeTruthy()
  await userEvent.click(screen.getByRole('button', { name: 'คืนค่าโจทย์หน้า 70' }))
  await userEvent.click(screen.getByRole('button', { name: 'คำนวณจำนวน S/P จากเป้าหมาย' }))
  const p = JSON.parse(screen.getByTestId('battery-scene').dataset.pack!)
  expect(p.series).toBe(23)
  expect(p.parallel).toBe(9)
})

it('integrates charge/discharge SOC from Ah and C-rate, and rest keeps SOC unchanged', async () => {
  mount()
  await screen.findByTestId('battery-scene')
  await userEvent.click(screen.getByRole('button', { name: /05 การทำงานภายในเซลล์/ }))
  await userEvent.click(screen.getByRole('button', { name: 'เปิดโจทย์เดิมจากบทเรียน' }))
  await userEvent.click(screen.getByRole('button', { name: 'เดินเวลาเซลล์ 10 นาที' }))
  expect(Number(screen.getByTestId('battery-scene').dataset.cellSoc)).toBeCloseTo(0.6 - 1 / 6)
  fireEvent.change(screen.getByRole('combobox', { name: 'โหมดการทำงาน' }), {
    target: { value: 'charge' },
  })
  await userEvent.click(screen.getByRole('button', { name: 'เดินเวลาเซลล์ 10 นาที' }))
  expect(Number(screen.getByTestId('battery-scene').dataset.cellSoc)).toBeCloseTo(0.6)
  fireEvent.change(screen.getByRole('combobox', { name: 'โหมดการทำงาน' }), {
    target: { value: 'rest' },
  })
  await userEvent.click(screen.getByRole('button', { name: 'เดินเวลาเซลล์ 10 นาที' }))
  expect(Number(screen.getByTestId('battery-scene').dataset.cellSoc)).toBeCloseTo(0.6)
})
it('keeps SOC spread and load experiments in Battery, with no balance controller', () => {
  mount()
  fireEvent.click(screen.getByRole('button', { name: /03 พฤติกรรมทางไฟฟ้า/ }))
  fireEvent.click(screen.getByText('เริ่มโจทย์ SOC ต่างกันเล็กน้อย'))
  expect(screen.getByText(/ΔV 5.100 mV/)).toBeTruthy()
  expect(screen.queryByText('Active')).toBeNull()
  expect(screen.queryByText('Passive')).toBeNull()
  expect(screen.queryByText('เปิดโจทย์เดิมจากบทเรียน')).toBeNull()
})
it('links cell selection to the cutaway, validates S and P and restores a valid ID', async () => {
  mount()
  const tabs = screen.getByRole('navigation').querySelectorAll('button')
  fireEvent.click(tabs[6]!)
  fireEvent.click(screen.getByRole('button', { name: 'เลือก G08-B' }))
  expect(screen.getByText('เซลล์ · Cell G08-B')).toBeTruthy()
  const series = screen.getByRole('spinbutton', { name: 'อนุกรม S' })
  fireEvent.change(series, { target: { value: '2.5' } })
  fireEvent.blur(series)
  expect(screen.getByRole('alert')).toBeTruthy()
  expect(screen.getByText('8S2P / 16 เซลล์')).toBeTruthy()
  fireEvent.change(series, { target: { value: '1' } })
  fireEvent.blur(series)
  expect(screen.getByText('1S2P / 2 เซลล์')).toBeTruthy()
  expect(screen.queryByRole('button', { name: 'เลือก G08-B' })).toBeNull()
  fireEvent.click(tabs[2]!)
  expect(screen.getByText('G01-A · แผ่นซ้อน')).toBeTruthy()
  fireEvent.click(screen.getByText('แยกหน่วยซ้ำ'))
  expect(screen.getByText('ขยายเพื่อให้มองเห็น')).toBeTruthy()
})
it('seeks the guided tour, reverses flow, pauses, rewinds and switches chemistry', () => {
  mount()
  const tabs = screen.getByRole('navigation').querySelectorAll('button')
  fireEvent.click(tabs[0]!)
  const slider = screen.getByRole('slider', { name: 'เวลาเรื่องเล่า' })
  for (const [time, label] of [
    [31, 'คายประจุ · โหลด'],
    [33, 'พัก · เปิดวงจร'],
    [35, 'ชาร์จ · แหล่งจ่าย'],
    [31, 'คายประจุ · โหลด'],
  ] as const) {
    fireEvent.change(slider, { target: { value: String(time) } })
    expect(document.querySelector('.bl-title')?.textContent).toContain(label)
  }
  fireEvent.click(tabs[5]!)
  fireEvent.click(screen.getByText('+10 นาที'))
  expect(document.querySelector('.bl-main')?.textContent).toContain('76.67%')
  fireEvent.change(screen.getByRole('slider', { name: 'ย้อนสถานะตามกราฟ' }), {
    target: { value: '0' },
  })
  expect(document.querySelector('.bl-main')?.textContent).toContain('80.00%')
  fireEvent.click(screen.getByText('ชาร์จ'))
  expect(document.querySelector('.bl-title')?.textContent).toContain('แหล่งจ่าย')
  fireEvent.click(screen.getByText('NMC'))
  expect(document.querySelector('.bl-title')?.textContent).toContain('NMC')
  expect(screen.getByText(/Liᵧ\(Ni,Mn,Co\)/)).toBeTruthy()
})
it('selects a real pair in the voltage chart and distinguishes OCV from load voltage', () => {
  mount()
  fireEvent.click(screen.getByRole('navigation').querySelectorAll('button')[3]!)
  const buttons = document.querySelectorAll('.bl-bars button')
  expect(buttons).toHaveLength(8)
  fireEvent.click(buttons[5]!)
  expect(screen.getByText('เซลล์ · Cell G06-A')).toBeTruthy()
  const before = buttons[2]!.textContent
  fireEvent.click(screen.getByText('+10 นาที'))
  expect(buttons[2]!.textContent).not.toBe(before)
  fireEvent.click(screen.getByText('พัก'))
  expect(screen.getByText('0.000 V')).toBeTruthy()
})
