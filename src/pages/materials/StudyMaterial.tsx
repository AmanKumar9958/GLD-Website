import React, { useState, useMemo, useRef, useEffect } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import {
  Search,
  Download,
  ExternalLink,
  FileText,
  Lock,
  FolderOpen,
  AlertCircle,
  Loader2,
  Check,
} from 'lucide-react'
import {
  getSignedDocumentUrl,
} from '../../services/studyMaterialService'
import { StudentDocument } from '../../types/studyMaterial'
import { useAuth } from '../../context/AuthContext'
import { usePublishedDocuments, queryKeys } from '../../hooks/useAppQueries'

function formatFileSize(bytes: number): string {
  const num = Number(bytes) || 0
  if (num < 1024) return `${num} B`
  if (num < 1024 * 1024) return `${(num / 1024).toFixed(1)} KB`
  return `${(num / (1024 * 1024)).toFixed(2)} MB`
}

function getFileExtension(fileName: string, mimeType: string): string {
  const ext = String(fileName || '').split('.').pop()?.toUpperCase()
  if (ext && ext.length <= 5) return ext
  if (mimeType?.includes('pdf')) return 'PDF'
  if (mimeType?.includes('image')) return 'IMG'
  return 'DOC'
}

function canInlinePreview(fileName: string, mimeType: string): boolean {
  const lower = `${fileName} ${mimeType}`.toLowerCase()
  return lower.includes('pdf') || lower.includes('image') || lower.includes('.png') || lower.includes('.jpg') || lower.includes('.jpeg') || lower.includes('.webp')
}

export const StudyMaterial: React.FC = () => {
  const { user, openAuthModal } = useAuth()
  const queryClient = useQueryClient()

  const { data: documents = [], isLoading } = usePublishedDocuments()
  const [selectedCategory, setSelectedCategory] = useState('All')
  const [searchQuery, setSearchQuery] = useState('')
  const [activeDocId, setActiveDocId] = useState<string | null>(null)
  const [activeAction, setActiveAction] = useState<'view' | 'download' | null>(null)
  const [downloadedDocId, setDownloadedDocId] = useState<string | null>(null)
  const [actionError, setActionError] = useState<string | null>(null)
  const downloadTimerRef = useRef<number | null>(null)

  useEffect(() => {
    return () => {
      if (downloadTimerRef.current) {
        window.clearTimeout(downloadTimerRef.current)
      }
    }
  }, [])

  const accessDocumentMutation = useMutation({
    mutationFn: ({ doc, downloadAsAttachment }: { doc: StudentDocument; downloadAsAttachment: boolean }) =>
      getSignedDocumentUrl(doc, downloadAsAttachment),
    onSuccess: (signedUrl, { doc, downloadAsAttachment }) => {
      queryClient.setQueryData<StudentDocument[]>(queryKeys.publishedDocuments, (prev = []) =>
        prev.map((item) =>
          item.id === doc.id ? { ...item, download_count: (item.download_count || 0) + 1 } : item
        )
      )

      if (downloadAsAttachment) {
        const link = document.createElement('a')
        link.href = signedUrl
        link.download = doc.file_name
        link.rel = 'noopener noreferrer'
        document.body.appendChild(link)
        link.click()
        document.body.removeChild(link)

        if (downloadTimerRef.current) {
          window.clearTimeout(downloadTimerRef.current)
        }
        setDownloadedDocId(doc.id)
        downloadTimerRef.current = window.setTimeout(() => {
          setDownloadedDocId((current) => (current === doc.id ? null : current))
        }, 1800)
      } else {
        window.open(signedUrl, '_blank', 'noopener,noreferrer')
      }
    },
    onError: (err: any) => {
      if (err?.message === 'AUTH_REQUIRED') {
        openAuthModal()
        return
      }
      setActionError(err?.message || 'Could not access document. Please try signing in again.')
    },
    onSettled: () => {
      setActiveDocId(null)
      setActiveAction(null)
    },
  })

  const categories = useMemo(() => {
    const map = new Map<string, number>()
    map.set('All', documents.length)
    documents.forEach((doc) => {
      const cat = doc.category || 'Test Papers'
      map.set(cat, (map.get(cat) || 0) + 1)
    })
    return Array.from(map.entries())
  }, [documents])

  const filteredDocuments = useMemo(() => {
    return documents.filter((doc) => {
      const matchCat = selectedCategory === 'All' || doc.category === selectedCategory
      const q = searchQuery.trim().toLowerCase()
      const matchSearch =
        !q ||
        doc.title.toLowerCase().includes(q) ||
        doc.file_name.toLowerCase().includes(q) ||
        (doc.description && doc.description.toLowerCase().includes(q))
      return matchCat && matchSearch
    })
  }, [documents, selectedCategory, searchQuery])

  const handleAccessDocument = async (doc: StudentDocument, downloadAsAttachment: boolean) => {
    setActionError(null)

    if (!user) {
      openAuthModal()
      return
    }

    setActiveDocId(doc.id)
    setActiveAction(downloadAsAttachment ? 'download' : 'view')
    accessDocumentMutation.mutate({ doc, downloadAsAttachment })
  }

  return (
    <div className="min-h-screen bg-[#F7F4EE] dark:bg-[#141416] text-[#18181B] dark:text-[#EFECE6] pt-16 pb-24 md:pb-16">
      {/* ── EDITORIAL HEADER ── */}
      <section className="py-10 sm:py-14 border-b border-[#18181B]/10 dark:border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-2xl space-y-2.5">
            <span className="font-mono text-xs text-[#B45309] dark:text-[#F59E0B]">Academic archive &amp; handouts</span>
            <h1 className="font-heading font-semibold text-3xl sm:text-5xl text-[#18181B] dark:text-[#EFECE6] tracking-tight leading-tight">
              Study Material &amp; Test Papers
            </h1>
            <p className="text-[#52504A] dark:text-[#A6A29A] text-sm sm:text-base leading-relaxed">
              Previous year papers, chapter notes, formula booklets, and printable mock sets for school boards and competitive exams.
            </p>
          </div>

          {!user ? (
            <div className="shrink-0 bg-[#FCFBF8] dark:bg-[#1C1C1F] border border-[#18181B]/12 dark:border-white/12 rounded-xl px-5 py-4 flex items-center gap-4 max-w-sm">
              <div className="p-2.5 rounded-lg bg-[#EFEBE2] dark:bg-[#26262A] text-[#B45309] dark:text-[#F59E0B] shrink-0">
                <Lock className="w-4 h-4" strokeWidth={1.5} />
              </div>
              <div className="flex-1 space-y-1">
                <p className="text-xs font-semibold text-[#18181B] dark:text-[#EFECE6]">Student login required to download</p>
                <p className="text-xs text-[#52504A] dark:text-[#A6A29A]">Sign in with your Google account to unlock PDF downloads.</p>
              </div>
              <button
                type="button"
                onClick={() => openAuthModal()}
                className="h-9 px-3.5 rounded-lg bg-[#18181B] hover:bg-[#B45309] text-[#F7F4EE] dark:bg-[#EFECE6] dark:hover:bg-[#F59E0B] dark:text-[#141416] dark:hover:text-white text-xs font-medium transition-colors shrink-0 cursor-pointer"
              >
                Sign in
              </button>
            </div>
          ) : (
            <div className="shrink-0 font-mono text-xs text-[#15803D] dark:text-[#4CC38A] bg-[#EDF5EE] dark:bg-[#15803D]/15 border border-[#15803D]/20 dark:border-[#4CC38A]/25 px-4 py-2.5 rounded-lg">
              Signed in &bull; Direct downloads unlocked
            </div>
          )}
        </div>
      </section>

      {/* ── CATALOG DIRECTORY ── */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
        {/* Category Underline Tabs + Search */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-3 mb-6 border-b border-[#18181B]/12 dark:border-white/12">
          <div className="flex items-center gap-6 overflow-x-auto no-scrollbar">
            {categories.map(([cat, count]) => {
              const isActive = selectedCategory === cat
              return (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`relative pb-3 text-sm font-medium whitespace-nowrap transition-colors flex items-center gap-2 cursor-pointer ${
                    isActive ? 'text-[#18181B] dark:text-[#EFECE6]' : 'text-[#52504A] dark:text-[#A6A29A] hover:text-[#18181B] dark:text-[#EFECE6]'
                  }`}
                >
                  <span>{cat}</span>
                  <span className="font-mono text-xs text-[#736E66] dark:text-[#858179]">{count}</span>
                  {isActive && (
                    <span className="absolute bottom-[-1px] left-0 right-0 h-[2px] bg-[#B45309]" />
                  )}
                </button>
              )
            })}
          </div>

          <div className="relative w-full md:w-72 pb-1">
            <Search className="w-4 h-4 text-[#736E66] dark:text-[#858179] absolute left-0 top-2" strokeWidth={1.5} />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search papers or notes"
              className="w-full pl-6 pr-2 py-1.5 bg-transparent border-b border-[#18181B]/20 focus:border-[#B45309] text-sm text-[#18181B] dark:text-[#EFECE6] placeholder-[#736E66] focus:outline-none transition-colors"
            />
          </div>
        </div>

        {actionError && (
          <div className="mb-6 p-3.5 rounded-lg bg-[#FEF2F2] dark:bg-[#B91C1C]/15 border border-[#B91C1C]/20 dark:border-[#F87171]/30 text-[#B91C1C] dark:text-[#F87171] text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" strokeWidth={1.5} />
            <span>{actionError}</span>
          </div>
        )}

        {/* Loading */}
        {isLoading && (
          <div className="divide-y divide-[#18181B]/10 dark:divide-white/10 border-y border-[#18181B]/10 dark:border-white/10">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center px-3 sm:px-4 py-5 animate-pulse">
                <div className="lg:col-span-2 flex lg:flex-col items-center lg:items-start justify-between gap-2">
                  <div className="h-5 w-14 rounded-[5px] bg-[#EFEBE2] dark:bg-[#26262A]" />
                  <div className="h-3.5 w-24 rounded bg-[#EFEBE2] dark:bg-[#26262A]" />
                </div>
                <div className="lg:col-span-6 space-y-2">
                  <div className="h-5 w-2/3 rounded bg-[#EFEBE2] dark:bg-[#26262A]" />
                  <div className="h-3.5 w-5/6 rounded bg-[#EFEBE2] dark:bg-[#26262A]" />
                  <div className="h-3 w-40 rounded bg-[#EFEBE2] dark:bg-[#26262A]" />
                </div>
                <div className="lg:col-span-2 flex lg:flex-col gap-2">
                  <div className="h-3.5 w-16 rounded bg-[#EFEBE2] dark:bg-[#26262A]" />
                  <div className="h-3.5 w-20 rounded bg-[#EFEBE2] dark:bg-[#26262A]" />
                </div>
                <div className="lg:col-span-2 flex items-center lg:justify-end gap-2">
                  <div className="h-9 w-16 rounded-lg bg-[#EFEBE2] dark:bg-[#26262A]" />
                  <div className="h-9 flex-1 lg:flex-none lg:w-28 rounded-lg bg-[#EFEBE2] dark:bg-[#26262A]" />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Empty State */}
        {!isLoading && filteredDocuments.length === 0 && (
          <div className="py-16 text-center border-b border-[#18181B]/10 dark:border-white/10">
            <FolderOpen className="w-10 h-10 text-[#736E66] dark:text-[#858179] mx-auto mb-3" strokeWidth={1.5} />
            <h3 className="font-heading font-semibold text-lg text-[#18181B] dark:text-[#EFECE6]">No study material found</h3>
            <p className="text-sm text-[#52504A] dark:text-[#A6A29A] mt-1">
              {searchQuery
                ? `No documents match "${searchQuery}". Try another search term.`
                : 'No documents have been published in this category yet.'}
            </p>
          </div>
        )}

        {/* Ledger Rows */}
        {!isLoading && filteredDocuments.length > 0 && (
          <>
            <div className="hidden lg:grid lg:grid-cols-12 gap-4 px-4 py-3 font-mono text-xs text-[#736E66] dark:text-[#858179] border-b border-[#18181B]/10 dark:border-white/10">
              <div className="col-span-2">Format &amp; category</div>
              <div className="col-span-6">Title &amp; summary</div>
              <div className="col-span-2">Size &amp; date</div>
              <div className="col-span-2 text-right">Access</div>
            </div>

            <div className="divide-y divide-[#18181B]/10 border-b border-[#18181B]/12 dark:border-white/12">
              {filteredDocuments.map((doc) => {
                const ext = getFileExtension(doc.file_name, doc.mime_type)
                const isDocBusy = activeDocId === doc.id
                const isViewing = isDocBusy && activeAction === 'view'
                const isDownloading = isDocBusy && activeAction === 'download'
                const isDownloaded = downloadedDocId === doc.id && !isDocBusy
                const previewable = canInlinePreview(doc.file_name, doc.mime_type)

                return (
                  <div
                    key={doc.id}
                    className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center px-3 sm:px-4 py-5 hover:bg-[#FCFBF8] dark:bg-[#1C1C1F] transition-colors"
                  >
                    {/* Col 1: Format & Category */}
                    <div className="lg:col-span-2 flex lg:flex-col items-center lg:items-start justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 font-mono text-xs font-medium px-2 py-0.5 rounded-[5px] bg-[#EFEBE2] dark:bg-[#26262A] text-[#18181B] dark:text-[#EFECE6]">
                        <FileText className="w-3.5 h-3.5 text-[#B45309] dark:text-[#F59E0B]" strokeWidth={1.5} />
                        <span>{ext}</span>
                      </span>
                      <span className="text-xs font-medium text-[#52504A] dark:text-[#A6A29A]">
                        {doc.category}
                      </span>
                    </div>

                    {/* Col 2: Title & Description */}
                    <div className="lg:col-span-6 space-y-1 pr-2">
                      <h3 className="font-heading font-semibold text-base sm:text-lg text-[#18181B] dark:text-[#EFECE6] leading-snug">
                        {doc.title}
                      </h3>
                      {doc.description && (
                        <p className="text-xs sm:text-sm text-[#52504A] dark:text-[#A6A29A] line-clamp-2 leading-relaxed">
                          {doc.description}
                        </p>
                      )}
                      <p className="font-mono text-xs text-[#736E66] dark:text-[#858179] truncate">
                        {doc.file_name}
                      </p>
                    </div>

                    {/* Col 3: Metadata */}
                    <div className="lg:col-span-2 flex lg:flex-col items-center lg:items-start gap-4 lg:gap-1 font-mono text-xs text-[#52504A] dark:text-[#A6A29A] tabular-nums">
                      <span>{formatFileSize(doc.file_size)}</span>
                      <span className="text-[#736E66] dark:text-[#858179]">
                        {new Date(doc.created_at).toLocaleDateString()}
                      </span>
                    </div>

                    {/* Col 4: Actions */}
                    <div className="lg:col-span-2 flex items-center lg:justify-end gap-2">
                      {previewable && (
                        <button
                          type="button"
                          onClick={() => handleAccessDocument(doc, false)}
                          disabled={isDocBusy}
                          className="h-9 px-3 rounded-lg border border-[#18181B]/15 bg-[#FCFBF8] dark:bg-[#1C1C1F] hover:bg-[#EFEBE2] dark:bg-[#26262A] text-[#18181B] dark:text-[#EFECE6] text-xs font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
                          title={user ? 'Open in new tab' : 'Sign in to preview'}
                        >
                          {isViewing ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" strokeWidth={1.5} />
                          ) : (
                            <ExternalLink className="w-3.5 h-3.5" strokeWidth={1.5} />
                          )}
                          <span>{isViewing ? 'Opening...' : 'View'}</span>
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => handleAccessDocument(doc, true)}
                        disabled={isDocBusy}
                        className={`group/dl relative overflow-hidden flex-1 lg:flex-none h-9 px-4 rounded-lg text-xs font-medium inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer disabled:opacity-75 ${
                          isDownloaded
                            ? 'bg-[#15803D] text-white dark:bg-[#15803D] dark:text-white'
                            : 'bg-[#18181B] hover:bg-[#B45309] text-[#F7F4EE] dark:bg-[#EFECE6] dark:hover:bg-[#F59E0B] dark:text-[#141416] dark:hover:text-white'
                        }`}
                      >
                        {!user ? (
                          <Lock className="w-3.5 h-3.5 text-[#D97706]" strokeWidth={1.5} />
                        ) : isDownloading ? (
                          <Download className="w-3.5 h-3.5 animate-download-nudge" strokeWidth={1.75} />
                        ) : isDownloaded ? (
                          <Check className="w-3.5 h-3.5 animate-check-pop" strokeWidth={2} />
                        ) : (
                          <Download className="w-3.5 h-3.5 transition-transform duration-150 group-hover/dl:translate-y-0.5" strokeWidth={1.5} />
                        )}
                        <span>
                          {isDownloading ? 'Downloading...' : isDownloaded ? 'Downloaded' : 'Download'}
                        </span>
                        {isDownloading && (
                          <span
                            aria-hidden="true"
                            className="absolute bottom-0 left-0 h-[2px] w-1/2 bg-[#D97706] dark:bg-[#B45309] animate-download-progress"
                          />
                        )}
                      </button>
                    </div>
                  </div>
                )
              })}
            </div>
          </>
        )}
      </div>
    </div>
  )
}
