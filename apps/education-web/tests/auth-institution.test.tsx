import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { cleanup, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
const api = vi.hoisted(() => ({ search: vi.fn() }))
vi.mock('../src/features/auth/membership-api', () => ({ getInstitutions: api.search }))
import { InstitutionField } from '../src/features/auth/components/InstitutionField'

const submitted = vi.fn()
function Form({ disabled = false }: { disabled?: boolean }) {
  const [value, setValue] = useState('')
  const [other, setOther] = useState('')
  return <form onSubmit={event => { event.preventDefault(); submitted({ value, other }) }}>
    <InstitutionField value={value} onChange={setValue} other={other} onOtherChange={setOther} disabled={disabled} />
    <button type="submit">ส่งฟอร์ม</button>
  </form>
}
beforeEach(() => {
  submitted.mockReset()
  api.search.mockReset().mockImplementation(async (query: string) =>
    [{ id: 'alpha', name: 'Institute Alpha' }, { id: 'beta', name: 'Institute Beta' }]
      .filter(row => row.name.toLowerCase().includes(query.toLowerCase())),
  )
})
afterEach(cleanup)

it('searches and selects in one dropdown without submitting on Enter', async () => {
  render(<Form />)
  const combo = screen.getByRole('combobox', { name: 'เลือกสถาบัน' })
  await userEvent.type(combo, 'Beta{Enter}')
  expect(submitted).not.toHaveBeenCalled()
  expect(await screen.findByRole('option', { name: 'Institute Beta' })).toBeTruthy()
  expect(screen.queryByRole('option', { name: 'Institute Alpha' })).toBeNull()
  await userEvent.keyboard('{ArrowDown}{Enter}')
  expect((combo as HTMLInputElement).value).toBe('Institute Beta')
  expect(screen.queryByRole('listbox')).toBeNull()
  await userEvent.click(screen.getByRole('button', { name: 'ส่งฟอร์ม' }))
  expect(submitted).toHaveBeenCalledWith({ value: 'beta', other: '' })
})

it('keeps the selected institution when searching again and cancelling with Escape', async () => {
  render(<Form />)
  const combo = screen.getByRole('combobox')
  await userEvent.click(combo)
  await userEvent.click(await screen.findByRole('option', { name: 'Institute Alpha' }))
  await userEvent.clear(combo)
  await userEvent.type(combo, 'not found')
  await screen.findByText('ไม่พบสถาบัน เลือก “อื่น ๆ” เพื่อระบุชื่อเองได้')
  await userEvent.keyboard('{Escape}')
  expect((combo as HTMLInputElement).value).toBe('Institute Alpha')
  await userEvent.click(screen.getByRole('button', { name: 'ส่งฟอร์ม' }))
  expect(submitted).toHaveBeenCalledWith({ value: 'alpha', other: '' })
})

it('offers only administrator-provided institutions and Other, with no empty option', async () => {
  render(<Form />)
  const combo = screen.getByRole('combobox')
  await userEvent.click(combo)
  await screen.findByRole('option', { name: 'Institute Alpha' })
  expect(screen.getAllByRole('option').map(option => option.textContent)).toEqual([
    'Institute Alpha', 'Institute Beta', 'อื่น ๆ — ระบุชื่อเอง',
  ])
  expect(screen.queryByRole('option', { name: 'ไม่ระบุสถาบัน' })).toBeNull()
  expect((combo as HTMLInputElement).value).toBe('')
  await userEvent.click(screen.getByRole('button', { name: 'ส่งฟอร์ม' }))
  expect(submitted).toHaveBeenCalledWith({ value: '', other: '' })
})

it('supports Other and requires an institution name before submission', async () => {
  render(<Form />)
  await userEvent.click(screen.getByRole('combobox'))
  await userEvent.click(screen.getByRole('option', { name: 'อื่น ๆ — ระบุชื่อเอง' }))
  const other = screen.getByLabelText('ชื่อสถาบัน / หน่วยงาน')
  expect((other as HTMLInputElement).required).toBe(true)
  await userEvent.click(screen.getByRole('button', { name: 'ส่งฟอร์ม' }))
  expect(submitted).not.toHaveBeenCalled()
  await userEvent.type(other, 'My institute')
  await userEvent.click(screen.getByRole('button', { name: 'ส่งฟอร์ม' }))
  expect(submitted).toHaveBeenCalledWith({ value: 'other', other: 'My institute' })
})

it('restores the committed selection on Tab or outside click without saving the search text', async () => {
  render(<Form />)
  const combo = screen.getByRole('combobox')
  await userEvent.click(combo)
  await userEvent.click(await screen.findByRole('option', { name: 'Institute Alpha' }))
  await userEvent.clear(combo)
  await userEvent.type(combo, 'unfinished query')
  await userEvent.tab()
  expect(screen.queryByRole('listbox')).toBeNull()
  expect((combo as HTMLInputElement).value).toBe('Institute Alpha')
})

it('offers Other and retry when the institution API fails', async () => {
  api.search.mockRejectedValueOnce(new Error('offline'))
  render(<Form />)
  await userEvent.click(screen.getByRole('combobox'))
  await screen.findByText('โหลดรายชื่อไม่ได้ เลือก “อื่น ๆ” หรือเว้นว่างไว้ได้')
  expect(screen.getByRole('option', { name: 'อื่น ๆ — ระบุชื่อเอง' })).toBeTruthy()
  await userEvent.click(screen.getByRole('button', { name: 'ลองใหม่' }))
  expect(await screen.findByRole('option', { name: 'Institute Alpha' })).toBeTruthy()
  expect(submitted).not.toHaveBeenCalled()
})

it('disables the dropdown and hides its list during form submission', async () => {
  const view = render(<Form />)
  await userEvent.click(screen.getByRole('combobox'))
  view.rerender(<Form disabled />)
  expect(screen.getByRole('combobox').matches(':disabled')).toBe(true)
  expect(screen.queryByRole('listbox')).toBeNull()
})

it('ignores a delayed search response after the query has changed', async () => {
  let resolveOld!: (rows: { id: string; name: string }[]) => void
  api.search.mockImplementation((query: string) => query === 'old'
    ? new Promise(resolve => { resolveOld = resolve })
    : Promise.resolve([{ id: 'beta', name: 'New result' }]))
  render(<Form />)
  const combo = screen.getByRole('combobox')
  await userEvent.type(combo, 'old')
  await waitFor(() => expect(resolveOld).toBeTypeOf('function'))
  await userEvent.clear(combo)
  await userEvent.type(combo, 'new')
  await screen.findByRole('option', { name: 'New result' })
  resolveOld([{ id: 'alpha', name: 'Old result' }])
  await waitFor(() => expect(screen.queryByRole('option', { name: 'Old result' })).toBeNull())
  expect(screen.getByRole('option', { name: 'New result' })).toBeTruthy()
})
