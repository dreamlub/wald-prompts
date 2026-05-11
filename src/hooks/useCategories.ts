import { useState, useEffect, useCallback } from 'react'
import { supabase } from '@/lib/supabase'
import type { Category } from '@/types'

export function useCategories() {
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)

  const fetch = useCallback(async () => {
    const { data } = await supabase
      .from('categories')
      .select('*')
      .order('created_at', { ascending: true })
    setCategories(data ?? [])
    setLoading(false)
  }, [])

  useEffect(() => { fetch() }, [fetch])

  const add = async (name: string, color: string) => {
    const { data, error } = await supabase
      .from('categories')
      .insert({ name, color })
      .select()
      .single()
    if (!error && data) setCategories(prev => [...prev, data])
    return { data, error }
  }

  const update = async (id: string, name: string, color: string) => {
    const { data, error } = await supabase
      .from('categories')
      .update({ name, color })
      .eq('id', id)
      .select()
      .single()
    if (!error && data) setCategories(prev => prev.map(c => c.id === id ? data : c))
    return { error }
  }

  const remove = async (id: string) => {
    const { error } = await supabase.from('categories').delete().eq('id', id)
    if (!error) setCategories(prev => prev.filter(c => c.id !== id))
    return { error }
  }

  return { categories, loading, add, update, remove, refetch: fetch }
}
