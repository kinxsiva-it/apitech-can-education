import { afterEach, expect, it, vi } from 'vitest'
import {
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MotorLibrary } from '../src/ui/ev-system-explorer-v2/motor-library/MotorLibrary'
import type { MotorSceneProps } from '../src/ui/ev-system-explorer-v2/motor-library/MotorLibraryScene'
const probe = vi.hoisted(() => ({ props: null as MotorSceneProps | null }))
vi.mock(
  '../src/ui/ev-system-explorer-v2/motor-library/MotorLibraryScene',
  () => ({
    default: (p: MotorSceneProps) => {
      probe.props = p
      return (
        <div
          data-testid="motor-canvas"
          data-display={p.display}
          data-selected={p.selected}
          data-comparison={p.comparison}
          data-presentation={p.presentation}
        >
          <button onClick={() => p.onPick('ipm', 'magnet')}>Pick IPM</button>
          <button onClick={() => p.onPick(p.comparison, 'rotor-core')}>
            Pick right rotor
          </button>
        </div>
      )
    },
  }),
)
afterEach(() => {
  cleanup()
  probe.props = null
})
it('opens eleven examples and choosing an actual 3D model enters its cutaway detail', async () => {
  render(<MotorLibrary onBack={() => {}} onInstalled={() => {}} />)
  await screen.findByTestId('motor-canvas')
  expect(document.querySelectorAll('.motors-card').length).toBe(11)
  await userEvent.click(screen.getByRole('button', { name: 'Pick IPM' }))
  expect(screen.getByTestId('motor-canvas').dataset.selected).toBe('ipm')
  expect(screen.getByTestId('motor-canvas').dataset.display).toBe('detail')
  expect(screen.getByTestId('motor-canvas').dataset.presentation).toBe(
    'cutaway',
  )
  expect(
    within(
      document.querySelector('.motors-inspector') as HTMLElement,
    ).getByRole('status').textContent,
  ).toContain('แม่เหล็กถาวร')
})
it('filters educational families without treating Hub and axial geometry as unrelated electrical principles', async () => {
  render(<MotorLibrary onBack={() => {}} onInstalled={() => {}} />)
  await screen.findByTestId('motor-canvas')
  await userEvent.click(screen.getByRole('button', { name: 'DC มีแปรงถ่าน' }))
  expect(document.querySelectorAll('.motors-card').length).toBe(2)
  await userEvent.click(screen.getByRole('button', { name: 'ทั้งหมด' }))
  const axial = Array.from(
    document.querySelectorAll<HTMLButtonElement>('.motors-card'),
  ).find((card) => card.textContent?.includes('AXIAL-FLUX PM'))!
  await userEvent.click(axial)
  expect(screen.getByTestId('motor-canvas').dataset.presentation).toBe(
    'exploded',
  )
  expect(screen.getByText(/Hub \/ mid-drive บอกตำแหน่งติดตั้ง/)).toBeTruthy()
})
it('keeps two different comparison models and inspects the right model without replacing the pair', async () => {
  render(<MotorLibrary onBack={() => {}} onInstalled={() => {}} />)
  await screen.findByTestId('motor-canvas')
  await userEvent.click(screen.getByRole('button', { name: 'เปรียบเทียบ 2 แบบ' }))
  expect(screen.getByRole('table')).toBeTruthy()
  fireEvent.change(
    screen.getByRole('combobox', { name: 'มอเตอร์เปรียบเทียบขวา' }),
    { target: { value: 'spm' } },
  )
  expect(probe.props?.selected).not.toBe(probe.props?.comparison)
  await userEvent.click(
    screen.getByRole('button', { name: 'Pick right rotor' }),
  )
  expect(screen.getByTestId('motor-canvas').dataset.display).toBe('compare')
  expect(probe.props?.selected).not.toBe(probe.props?.comparison)
  const inspector = document.querySelector('.motors-inspector') as HTMLElement
  expect(within(inspector).getByRole('heading', { level: 3 }).textContent).toBe(
    'SPM / PMSM',
  )
})
it('offers both the original vehicle motor and return to the vehicle overview', async () => {
  const back = vi.fn(),
    installed = vi.fn()
  render(<MotorLibrary onBack={back} onInstalled={installed} />)
  await screen.findByTestId('motor-canvas')
  await userEvent.click(
    screen.getByRole('button', { name: 'กลับหน้ามอเตอร์ ↗' }),
  )
  expect(installed).toHaveBeenCalledOnce()
  await userEvent.click(screen.getByRole('button', { name: 'Pick IPM' }))
  await userEvent.click(screen.getByRole('button', { name: '← กลับภาพรวมระบบ' }))
  expect(back).toHaveBeenCalledOnce()
})
