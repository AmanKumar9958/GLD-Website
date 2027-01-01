import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { StudyMaterial } from './StudyMaterial'
import type { StudentDocument } from '../../types/studyMaterial'

const mockOpenAuthModal = vi.fn()
const mockGetSignedDocumentUrl = vi.fn()

let mockUser: { id: string } | null = null
let mockLoading = false

const mockDocs: StudentDocument[] = [
  {
    id: 'doc-1',
    title: 'SSC CGL Quant Formula Book',
    description: 'Complete formulas for arithmetic & advance maths',
    category: 'Formula Sheets',
    file_name: 'quant-formulas.pdf',
    file_path: 'docs/quant-formulas.pdf',
    file_size: 204800,
    mime_type: 'application/pdf',
    download_count: 10,
    is_published: true,
    created_at: new Date().toISOString(),
  },
  {
    id: 'doc-2',
    title: 'Supreme Court JCA Previous Paper',
    description: 'Solved paper 2024',
    category: 'Test Papers',
    file_name: 'jca-2024.pdf',
    file_path: 'docs/jca-2024.pdf',
    file_size: 512000,
    mime_type: 'application/pdf',
    download_count: 5,
    is_published: true,
    created_at: new Date().toISOString(),
  },
]

vi.mock('../../hooks/useAppQueries', () => ({
  queryKeys: { publishedDocuments: ['publishedDocuments'] },
  usePublishedDocuments: () => ({
    data: mockLoading ? [] : mockDocs,
    isLoading: mockLoading,
  }),
}))

vi.mock('../../services/studyMaterialService', () => ({
  getSignedDocumentUrl: (...args: unknown[]) => mockGetSignedDocumentUrl(...args),
}))

vi.mock('../../context/AuthContext', () => ({
  useAuth: () => ({
    user: mockUser,
    openAuthModal: mockOpenAuthModal,
  }),
}))

function renderMaterial() {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  return render(
    <QueryClientProvider client={qc}>
      <StudyMaterial />
    </QueryClientProvider>
  )
}

describe('StudyMaterial', () => {
  beforeEach(() => {
    mockUser = null
    mockLoading = false
    mockOpenAuthModal.mockReset()
    mockGetSignedDocumentUrl.mockReset()
  })

  it('shows skeleton rows while loading', () => {
    mockLoading = true
    const { container } = renderMaterial()
    expect(container.querySelectorAll('.animate-pulse').length).toBe(4)
  })

  it('filters documents by category and search input', async () => {
    const user = userEvent.setup()
    renderMaterial()

    expect(screen.getByText('SSC CGL Quant Formula Book')).toBeInTheDocument()
    expect(screen.getByText('Supreme Court JCA Previous Paper')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /Test Papers/i }))
    expect(screen.queryByText('SSC CGL Quant Formula Book')).not.toBeInTheDocument()
    expect(screen.getByText('Supreme Court JCA Previous Paper')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /All/i }))
    await user.type(screen.getByPlaceholderText('Search papers or notes'), 'Quant')
    expect(screen.getByText('SSC CGL Quant Formula Book')).toBeInTheDocument()
    expect(screen.queryByText('Supreme Court JCA Previous Paper')).not.toBeInTheDocument()
  })

  it('prompts login when signed out, and fetches signed URL when signed in', async () => {
    const user = userEvent.setup()
    const openSpy = vi.spyOn(window, 'open').mockImplementation(() => null)
    mockGetSignedDocumentUrl.mockResolvedValue('https://example.com/signed.pdf')

    const { rerender } = renderMaterial()

    await user.click(screen.getAllByRole('button', { name: /download/i })[0])
    expect(mockOpenAuthModal).toHaveBeenCalledTimes(1)

    mockUser = { id: 'u1' }
    const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } })
    rerender(
      <QueryClientProvider client={qc}>
        <StudyMaterial />
      </QueryClientProvider>
    )

    await user.click(screen.getAllByRole('button', { name: /view/i })[0])
    expect(mockGetSignedDocumentUrl).toHaveBeenCalledWith(mockDocs[0], false)

    openSpy.mockRestore()
  })

  it('shows downloading and downloaded states when downloading a document', async () => {
    const user = userEvent.setup()
    mockUser = { id: 'u1' }

    let resolveUrl!: (value: string) => void
    mockGetSignedDocumentUrl.mockImplementation(
      () =>
        new Promise<string>((resolve) => {
          resolveUrl = resolve
        })
    )

    renderMaterial()

    await user.click(screen.getAllByRole('button', { name: /^download$/i })[0])
    expect(screen.getByRole('button', { name: /downloading\.\.\./i })).toBeDisabled()

    resolveUrl('https://example.com/signed.pdf')
    expect(await screen.findByRole('button', { name: /^downloaded$/i })).toBeInTheDocument()
  })
})
