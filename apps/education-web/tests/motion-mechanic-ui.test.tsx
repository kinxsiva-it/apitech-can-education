import { afterEach, expect, it, vi } from 'vitest'
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MotionMechanic } from '../src/ui/motion-mechanic/MotionMechanic'
import {
  DEFAULT_ENGINE,
  engineSample,
} from '../src/simulator/engine/fourStroke'
import type { EngineSceneProps } from '../src/ui/motion-mechanic/EngineScene'

const scene = vi.hoisted(() => ({
  renders: 0,
  props: null as EngineSceneProps | null,
}))
vi.mock('../src/ui/motion-mechanic/EngineScene', () => ({
  default: (props: EngineSceneProps) => {
    scene.renders++
    scene.props = props
    return (
      <div
        data-testid="engine-scene"
        data-playing={String(props.playing)}
        data-view={props.view}
        data-selected={props.selected}
        data-rpm={props.settings.rpm}
        data-cutaway={String(props.cutaway)}
      >
        <button onClick={() => props.onSensor('ckp')}>Scene CKP</button>
      </div>
    )
  },
}))
afterEach(() => {
  cleanup()
  scene.renders = 0
  scene.props = null
})

it('opens the procedural engine and exposes seven selectable sensor locations', async () => {
  render(<MotionMechanic />)
  await screen.findByTestId('engine-scene')
  expect(document.querySelectorAll('.mechanic-sensor-list button').length).toBe(
    7,
  )
  await userEvent.click(screen.getByRole('button', { name: 'Scene CKP' }))
  expect(screen.getByTestId('engine-scene').dataset.selected).toBe('ckp')
  expect(screen.getByTestId('engine-scene').dataset.view).toBe('sensor')
  expect(screen.getByText(/CKP ซ้ำทุก 360°/)).toBeTruthy()
})
it('seeking pauses the engine without resetting the selected camera preset', async () => {
  render(<MotionMechanic />)
  await screen.findByTestId('engine-scene')
  await userEvent.click(screen.getByRole('button', { name: 'ระบบเชื้อเพลิง' }))
  await userEvent.click(screen.getByRole('button', { name: '+10°' }))
  expect(screen.getByTestId('engine-scene').dataset.playing).toBe('false')
  expect(screen.getByTestId('engine-scene').dataset.view).toBe('fuel')
  expect(
    (
      screen.getByRole('slider', {
        name: 'องศาเพลาข้อเหวี่ยง',
      }) as HTMLInputElement
    ).value,
  ).toBe('100')
  fireEvent.change(screen.getByRole('slider', { name: 'องศาเพลาข้อเหวี่ยง' }), {
    target: { value: '410' },
  })
  expect(screen.getByText('POWER')).toBeTruthy()
})
it('changed advance seeks to the real firing angle and reset restores the teaching configuration', async () => {
  render(<MotionMechanic />)
  await screen.findByTestId('engine-scene')
  fireEvent.change(screen.getByRole('slider', { name: 'ไฟจุดระเบิดล่วงหน้า' }), {
    target: { value: '30' },
  })
  await userEvent.click(
    screen.getByRole('button', { name: 'หยุดตรงองศาจุดระเบิด ↗' }),
  )
  expect(
    (
      screen.getByRole('slider', {
        name: 'องศาเพลาข้อเหวี่ยง',
      }) as HTMLInputElement
    ).value,
  ).toBe('330')
  await userEvent.click(screen.getByRole('button', { name: 'ฉีดก่อนวาล์วเปิด' }))
  expect(
    (screen.getByRole('slider', { name: 'สิ้นสุดการฉีด EOI' }) as HTMLInputElement)
      .value,
  ).toBe('700')
  await userEvent.click(screen.getByRole('button', { name: 'คืนค่าเครื่องยนต์' }))
  expect(
    (
      screen.getByRole('slider', {
        name: 'ไฟจุดระเบิดล่วงหน้า',
      }) as HTMLInputElement
    ).value,
  ).toBe('18')
  expect(
    (
      screen.getByRole('slider', {
        name: 'องศาเพลาข้อเหวี่ยง',
      }) as HTMLInputElement
    ).value,
  ).toBe('90')
})
it('telemetry renders the instruments without rerendering the 3D parent', async () => {
  render(<MotionMechanic />)
  await screen.findByTestId('engine-scene')
  const renders = scene.renders
  await act(async () => {
    scene.props?.readouts.publish(engineSample(630, DEFAULT_ENGINE))
  })
  expect(
    screen.getByText('EXHAUST', { selector: '.mechanic-phase small' }),
  ).toBeTruthy()
  expect(scene.renders).toBe(renders)
  fireEvent.change(screen.getByRole('slider', { name: 'รอบเครื่องยนต์' }), {
    target: { value: '3000' },
  })
  expect(screen.getByTestId('engine-scene').dataset.rpm).toBe('3000')
})
it('timing diagram supports keyboard seeking and the assembly switch changes the scene', async () => {
  render(<MotionMechanic />)
  await screen.findByTestId('engine-scene')
  fireEvent.keyDown(
    screen.getByRole('button', { name: /แผนภาพจังหวะเครื่องยนต์/ }),
    { key: 'ArrowRight' },
  )
  expect(
    (
      screen.getByRole('slider', {
        name: 'องศาเพลาข้อเหวี่ยง',
      }) as HTMLInputElement
    ).value,
  ).toBe('100')
  await userEvent.click(screen.getByRole('button', { name: 'ประกอบครบ' }))
  expect(screen.getByTestId('engine-scene').dataset.cutaway).toBe('false')
})

it('places the engine settings after the model and keeps the timing notes read-only', async () => {
  render(<MotionMechanic />)
  const scene = await screen.findByTestId('engine-scene')
  const notes = screen.getByRole('complementary', { name: 'เนื้อหาประกอบการสอน' })
  expect(notes.querySelector('input, select, button')).toBeNull()
  const controls = scene.closest('.mechanic-main')!.querySelectorAll('.mechanic-controls input')
  expect(controls.length).toBe(8)
  for (const field of controls) {
    expect(scene.compareDocumentPosition(field) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
  }
})
