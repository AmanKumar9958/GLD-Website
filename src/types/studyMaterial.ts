export interface StudentDocument {
  id: string
  title: string
  description: string | null
  category: string
  file_path: string
  file_name: string
  file_size: number
  mime_type: string
  download_count: number
  is_published: boolean
  created_at: string
  updated_at?: string
}
