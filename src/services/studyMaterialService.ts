import { supabase } from '../lib/supabase'
import { fetchFromRedisEdge } from '../lib/edgeCache'
import { StudentDocument } from '../types/studyMaterial'

const BUCKET_NAME = 'student-documents'

/**
 * Fetch all published study material documents (catalog visible publicly; downloads require login)
 */
export async function fetchPublishedDocuments(): Promise<StudentDocument[]> {
  const cached = await fetchFromRedisEdge<StudentDocument[]>('published_documents')
  if (cached) return cached

  const { data, error } = await supabase
    .from('student_documents')
    .select('*')
    .eq('is_published', true)
    .order('created_at', { ascending: false })

  if (error) {
    console.error('Error fetching study material:', error)
    throw error
  }

  return (data || []) as StudentDocument[]
}

/**
 * Generate a 5-minute signed URL from private Supabase Storage bucket 'student-documents'.
 * Only works for authenticated students per storage RLS policies.
 */
export async function getSignedDocumentUrl(
  doc: StudentDocument,
  asAttachment = true
): Promise<string> {
  const { data: authData } = await supabase.auth.getUser()
  if (!authData?.user) {
    throw new Error('AUTH_REQUIRED')
  }

  const options = asAttachment ? { download: doc.file_name } : undefined
  const { data, error } = await supabase.storage
    .from(BUCKET_NAME)
    .createSignedUrl(doc.file_path, 300, options)

  if (error || !data?.signedUrl) {
    console.error('Error generating signed download URL:', error)
    throw new Error(error?.message || 'Unable to generate secure download link')
  }

  // Record download count safely via SECURITY DEFINER RPC
  try {
    await supabase.rpc('increment_document_download', { doc_id: doc.id })
  } catch (e) {
    // Non-blocking telemetry increment
  }

  return data.signedUrl
}
