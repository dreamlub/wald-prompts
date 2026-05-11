export interface Category {
  id: string
  name: string
  color: string
  created_at: string
}

export interface Prompt {
  id: string
  category_id: string | null
  title: string
  content: string
  is_favorite: boolean
  created_at: string
  updated_at: string
}
