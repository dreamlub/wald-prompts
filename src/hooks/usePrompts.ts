import { useState, useEffect, useCallback } from 'react'
import { supabase } from '@/lib/supabase'
import type { Prompt } from '@/types'

export function usePrompts(categoryId: string | null) {
  const [prompts, setPrompts] = useState<Prompt[]>([])
  const [loading, setLoading] = useState(true)

  const fetch = useCallback(async () => {
    setLoading(true)
    let query = supabase.from('prompts').select('*')

    if (categoryId === 'favorites') {
      query = query.eq('is_favorite', true)
    } else if (categoryId === 'all') {
      // no filter
    } else if (categoryId) {
      query = query.eq('category_id', categoryId)
    }

    const { data } = await query.order('updated_at', { ascending: false })
    setPrompts(data ?? [])
    setLoading(false)
  }, [categoryId])

  useEffect(() => { fetch() }, [fetch])

  const add = async (title: string, content: string, catId: string | null) => {
    const { data, error } = await supabase
      .from('prompts')
      .insert({ title, content, category_id: catId, is_favorite: false })
      .select()
      .single()
    if (!error && data) setPrompts(prev => [data, ...prev])
    return { data, error }
  }

  const update = async (id: string, fields: Partial<Pick<Prompt, 'title' | 'content' | 'category_id' | 'is_favorite'>>) => {
    const { data, error } = await supabase
      .from('prompts')
      .update({ ...fields, updated_at: new Date().toISOString() })
      .eq('id', id)
      .select()
      .single()
    if (!error && data) setPrompts(prev => prev.map(p => p.id === id ? data : p))
    return { data, error }
  }

  const remove = async (id: string) => {
    const { error } = await supabase.from('prompts').delete().eq('id', id)
    if (!error) setPrompts(prev => prev.filter(p => p.id !== id))
    return { error }
  }

  return { prompts, loading, add, update, remove, refetch: fetch }
}
