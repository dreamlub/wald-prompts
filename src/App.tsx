import { useState, useMemo } from 'react'
import { Toaster, toast } from 'sonner'
import { TooltipProvider } from '@/components/ui/tooltip'
import { CategorySidebar } from '@/components/CategorySidebar'
import { PromptList } from '@/components/PromptList'
import { PromptDetail } from '@/components/PromptDetail'
import { useCategories } from '@/hooks/useCategories'
import { usePrompts } from '@/hooks/usePrompts'
import type { Prompt } from '@/types'

export default function App() {
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>('all')
  const [selectedPromptId, setSelectedPromptId] = useState<string | null>(null)

  const { categories, add: addCategory, update: updateCategory, remove: removeCategory } = useCategories()
  const { prompts: allPrompts, loading: promptsLoading, add: addPrompt, update: updatePrompt, remove: removePrompt } = usePrompts('all')

  const filteredPrompts = useMemo(() => {
    if (selectedCategoryId === 'all') return allPrompts
    if (selectedCategoryId === 'favorites') return allPrompts.filter(p => p.is_favorite)
    return allPrompts.filter(p => p.category_id === selectedCategoryId)
  }, [allPrompts, selectedCategoryId])

  const selectedPrompt = useMemo(
    () => allPrompts.find(p => p.id === selectedPromptId) ?? null,
    [allPrompts, selectedPromptId]
  )

  const promptCounts = useMemo(() => {
    const counts: Record<string, number> = { __total__: allPrompts.length }
    allPrompts.forEach(p => {
      if (p.category_id) counts[p.category_id] = (counts[p.category_id] ?? 0) + 1
      if (p.is_favorite) counts['favorites'] = (counts['favorites'] ?? 0) + 1
    })
    return counts
  }, [allPrompts])

  const handleNewPrompt = async () => {
    const catId = selectedCategoryId !== 'all' && selectedCategoryId !== 'favorites'
      ? selectedCategoryId
      : null
    const { data, error } = await addPrompt('새 프롬프트', '', catId)
    if (error) { toast.error('생성 실패'); return }
    if (data) setSelectedPromptId(data.id)
  }

  const handleSelectCategory = (id: string | null) => {
    setSelectedCategoryId(id)
    setSelectedPromptId(null)
  }

  const handleDeleteCategory = async (id: string) => {
    const { error } = await removeCategory(id)
    if (error) { toast.error('삭제 실패'); return }
    if (selectedCategoryId === id) setSelectedCategoryId('all')
    toast.success('카테고리가 삭제되었습니다')
  }

  const handleUpdatePrompt = async (
    id: string,
    fields: Partial<Pick<Prompt, 'title' | 'content' | 'category_id' | 'is_favorite'>>
  ) => {
    const { error } = await updatePrompt(id, fields)
    if (error) toast.error('저장 실패')
  }

  const handleDeletePrompt = async (id: string) => {
    const { error } = await removePrompt(id)
    if (error) { toast.error('삭제 실패'); return }
    setSelectedPromptId(null)
    toast.success('삭제되었습니다')
  }

  return (
    <TooltipProvider>
      <div className="flex h-screen overflow-hidden bg-background">
        <CategorySidebar
          categories={categories}
          selectedId={selectedCategoryId}
          promptCounts={promptCounts}
          onSelect={handleSelectCategory}
          onAdd={async (name, color) => {
            const { error } = await addCategory(name, color)
            if (error) toast.error('카테고리 추가 실패')
            else toast.success('카테고리가 추가되었습니다')
          }}
          onUpdate={async (id, name, color) => {
            const { error } = await updateCategory(id, name, color)
            if (error) toast.error('수정 실패')
          }}
          onDelete={handleDeleteCategory}
        />

        {promptsLoading ? (
          <div className="flex-1 flex items-center justify-center text-muted-foreground text-sm">
            불러오는 중...
          </div>
        ) : (
          <>
            <PromptList
              prompts={filteredPrompts}
              categories={categories}
              selectedId={selectedPromptId}
              onSelect={setSelectedPromptId}
              onNew={handleNewPrompt}
            />
            <PromptDetail
              prompt={selectedPrompt}
              categories={categories}
              onUpdate={handleUpdatePrompt}
              onDelete={handleDeletePrompt}
            />
          </>
        )}
      </div>
      <Toaster position="bottom-right" />
    </TooltipProvider>
  )
}
