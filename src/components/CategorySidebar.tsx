import { useState } from 'react'
import { Plus, Star, LayoutGrid, Pencil, Trash2, Check, X, PanelLeftClose, PanelLeftOpen } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { cn } from '@/lib/utils'
import type { Category } from '@/types'

const CATEGORY_COLORS = [
  '#6366f1', '#8b5cf6', '#ec4899', '#ef4444',
  '#f97316', '#eab308', '#22c55e', '#14b8a6',
  '#3b82f6', '#64748b',
]

interface Props {
  categories: Category[]
  selectedId: string | null
  promptCounts: Record<string, number>
  onSelect: (id: string | null) => void
  onAdd: (name: string, color: string) => Promise<void>
  onUpdate: (id: string, name: string, color: string) => Promise<void>
  onDelete: (id: string) => Promise<void>
}

export function CategorySidebar({
  categories,
  selectedId,
  promptCounts,
  onSelect,
  onAdd,
  onUpdate,
  onDelete,
}: Props) {
  const [collapsed, setCollapsed] = useState(false)
  const [adding, setAdding] = useState(false)
  const [newName, setNewName] = useState('')
  const [newColor, setNewColor] = useState(CATEGORY_COLORS[0])
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editName, setEditName] = useState('')
  const [editColor, setEditColor] = useState('')

  const totalCount = promptCounts['__total__'] ?? 0
  const favoriteCount = promptCounts['favorites'] ?? 0

  const handleAdd = async () => {
    if (!newName.trim()) return
    await onAdd(newName.trim(), newColor)
    setNewName('')
    setNewColor(CATEGORY_COLORS[0])
    setAdding(false)
  }

  const startEdit = (cat: Category) => {
    setEditingId(cat.id)
    setEditName(cat.name)
    setEditColor(cat.color)
  }

  const handleEdit = async (id: string) => {
    if (!editName.trim()) return
    await onUpdate(id, editName.trim(), editColor)
    setEditingId(null)
  }

  const getSelectedLabel = () => {
    if (selectedId === 'all') return null
    if (selectedId === 'favorites') return { color: '#eab308', name: '즐겨찾기' }
    const cat = categories.find(c => c.id === selectedId)
    return cat ? { color: cat.color, name: cat.name } : null
  }

  const selected = getSelectedLabel()

  if (collapsed) {
    return (
      <div className="w-10 border-r flex flex-col items-center bg-sidebar h-full shrink-0 py-2 gap-2">
        <Tooltip>
          <TooltipTrigger asChild>
            <button
              onClick={() => setCollapsed(false)}
              className="p-1.5 rounded-md text-sidebar-foreground hover:bg-sidebar-accent transition-colors"
            >
              <PanelLeftOpen className="size-4" />
            </button>
          </TooltipTrigger>
          <TooltipContent side="right">사이드바 열기</TooltipContent>
        </Tooltip>

        <div className="w-px flex-1 bg-border my-1" />

        {/* 선택된 카테고리 색상 표시 */}
        <Tooltip>
          <TooltipTrigger asChild>
            <button
              onClick={() => setCollapsed(false)}
              className="p-1.5 rounded-md hover:bg-sidebar-accent transition-colors"
            >
              {selected
                ? <span className="size-3 rounded-full block" style={{ backgroundColor: selected.color }} />
                : <LayoutGrid className="size-4 text-sidebar-foreground opacity-70" />
              }
            </button>
          </TooltipTrigger>
          <TooltipContent side="right">{selected?.name ?? '전체'}</TooltipContent>
        </Tooltip>
      </div>
    )
  }

  return (
    <div className="w-56 border-r flex flex-col bg-sidebar h-full shrink-0">
      <div className="px-4 py-3 border-b flex items-center justify-between">
        <h1 className="text-sm font-semibold text-sidebar-foreground">Prompt Vault</h1>
        <Tooltip>
          <TooltipTrigger asChild>
            <button
              onClick={() => setCollapsed(true)}
              className="p-1 rounded text-muted-foreground hover:text-foreground hover:bg-sidebar-accent transition-colors"
            >
              <PanelLeftClose className="size-4" />
            </button>
          </TooltipTrigger>
          <TooltipContent side="right">사이드바 닫기</TooltipContent>
        </Tooltip>
      </div>

      <ScrollArea className="flex-1">
        <div className="p-2 space-y-0.5">
          <button
            onClick={() => onSelect('all')}
            className={cn(
              'w-full flex items-center gap-2 px-2 py-1.5 rounded-md text-sm text-left transition-colors',
              selectedId === 'all'
                ? 'bg-sidebar-accent text-sidebar-accent-foreground font-medium'
                : 'text-sidebar-foreground hover:bg-sidebar-accent/60'
            )}
          >
            <LayoutGrid className="size-4 shrink-0 opacity-70" />
            <span className="flex-1 truncate">전체</span>
            <span className="text-xs text-muted-foreground">{totalCount}</span>
          </button>

          <button
            onClick={() => onSelect('favorites')}
            className={cn(
              'w-full flex items-center gap-2 px-2 py-1.5 rounded-md text-sm text-left transition-colors',
              selectedId === 'favorites'
                ? 'bg-sidebar-accent text-sidebar-accent-foreground font-medium'
                : 'text-sidebar-foreground hover:bg-sidebar-accent/60'
            )}
          >
            <Star className="size-4 shrink-0 opacity-70" />
            <span className="flex-1 truncate">즐겨찾기</span>
            <span className="text-xs text-muted-foreground">{favoriteCount}</span>
          </button>

          <div className="pt-2 pb-1 px-2">
            <p className="text-xs text-muted-foreground font-medium uppercase tracking-wider">카테고리</p>
          </div>

          {categories.map(cat => (
            <div key={cat.id} className="group relative">
              {editingId === cat.id ? (
                <div className="px-2 py-1 space-y-1">
                  <Input
                    value={editName}
                    onChange={e => setEditName(e.target.value)}
                    className="h-7 text-xs"
                    onKeyDown={e => { if (e.key === 'Enter') handleEdit(cat.id); if (e.key === 'Escape') setEditingId(null) }}
                    autoFocus
                  />
                  <div className="flex gap-1 flex-wrap">
                    {CATEGORY_COLORS.map(c => (
                      <button
                        key={c}
                        className={cn('size-4 rounded-full transition-transform', editColor === c && 'ring-2 ring-offset-1 ring-foreground scale-110')}
                        style={{ backgroundColor: c }}
                        onClick={() => setEditColor(c)}
                      />
                    ))}
                  </div>
                  <div className="flex gap-1">
                    <Button size="sm" className="h-6 text-xs flex-1" onClick={() => handleEdit(cat.id)}>
                      <Check className="size-3 mr-1" /> 저장
                    </Button>
                    <Button size="sm" variant="ghost" className="h-6 text-xs" onClick={() => setEditingId(null)}>
                      <X className="size-3" />
                    </Button>
                  </div>
                </div>
              ) : (
                <button
                  onClick={() => onSelect(cat.id)}
                  className={cn(
                    'w-full flex items-center gap-2 px-2 py-1.5 rounded-md text-sm text-left transition-colors',
                    selectedId === cat.id
                      ? 'bg-sidebar-accent text-sidebar-accent-foreground font-medium'
                      : 'text-sidebar-foreground hover:bg-sidebar-accent/60'
                  )}
                >
                  <span className="size-2.5 rounded-full shrink-0" style={{ backgroundColor: cat.color }} />
                  <span className="flex-1 truncate">{cat.name}</span>
                  <span className="text-xs text-muted-foreground">{promptCounts[cat.id] ?? 0}</span>
                </button>
              )}

              {editingId !== cat.id && (
                <div className="absolute right-1 top-1/2 -translate-y-1/2 hidden group-hover:flex items-center gap-0.5">
                  <button
                    onClick={e => { e.stopPropagation(); startEdit(cat) }}
                    className="p-0.5 rounded text-muted-foreground hover:text-foreground"
                  >
                    <Pencil className="size-3" />
                  </button>
                  <button
                    onClick={e => { e.stopPropagation(); onDelete(cat.id) }}
                    className="p-0.5 rounded text-muted-foreground hover:text-destructive"
                  >
                    <Trash2 className="size-3" />
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      </ScrollArea>

      <div className="p-2 border-t">
        {adding ? (
          <div className="space-y-1.5">
            <Input
              value={newName}
              onChange={e => setNewName(e.target.value)}
              placeholder="카테고리 이름"
              className="h-7 text-xs"
              onKeyDown={e => { if (e.key === 'Enter') handleAdd(); if (e.key === 'Escape') setAdding(false) }}
              autoFocus
            />
            <div className="flex gap-1 flex-wrap px-0.5">
              {CATEGORY_COLORS.map(c => (
                <button
                  key={c}
                  className={cn('size-4 rounded-full transition-transform', newColor === c && 'ring-2 ring-offset-1 ring-foreground scale-110')}
                  style={{ backgroundColor: c }}
                  onClick={() => setNewColor(c)}
                />
              ))}
            </div>
            <div className="flex gap-1">
              <Button size="sm" className="h-7 text-xs flex-1" onClick={handleAdd}>추가</Button>
              <Button size="sm" variant="ghost" className="h-7 text-xs" onClick={() => setAdding(false)}>취소</Button>
            </div>
          </div>
        ) : (
          <Button
            variant="ghost"
            size="sm"
            className="w-full h-7 text-xs justify-start text-muted-foreground"
            onClick={() => setAdding(true)}
          >
            <Plus className="size-3.5 mr-1" /> 카테고리 추가
          </Button>
        )}
      </div>
    </div>
  )
}
