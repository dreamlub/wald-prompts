import { useState } from 'react'
import { Plus, Search, Star, ChevronUp, ChevronDown } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { ScrollArea } from '@/components/ui/scroll-area'
import { cn } from '@/lib/utils'
import type { Prompt, Category } from '@/types'

type SortField = 'updated_at' | 'title'
type SortDir = 'asc' | 'desc'

interface Props {
  prompts: Prompt[]
  categories: Category[]
  selectedId: string | null
  onSelect: (id: string) => void
  onNew: () => void
}

export function PromptList({ prompts, categories, selectedId, onSelect, onNew }: Props) {
  const [search, setSearch] = useState('')
  const [sortField, setSortField] = useState<SortField>('updated_at')
  const [sortDir, setSortDir] = useState<SortDir>('desc')

  const getCategoryColor = (catId: string | null) => {
    if (!catId) return '#94a3b8'
    return categories.find(c => c.id === catId)?.color ?? '#94a3b8'
  }

  const filtered = prompts
    .filter(p => {
      if (!search.trim()) return true
      const q = search.toLowerCase()
      return p.title.toLowerCase().includes(q) || p.content.toLowerCase().includes(q)
    })
    .sort((a, b) => {
      let cmp = 0
      if (sortField === 'updated_at') {
        cmp = new Date(a.updated_at).getTime() - new Date(b.updated_at).getTime()
      } else {
        cmp = a.title.localeCompare(b.title, 'ko')
      }
      return sortDir === 'asc' ? cmp : -cmp
    })

  const toggleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDir(d => d === 'asc' ? 'desc' : 'asc')
    } else {
      setSortField(field)
      setSortDir('desc')
    }
  }

  const SortButton = ({ field, label }: { field: SortField; label: string }) => (
    <button
      onClick={() => toggleSort(field)}
      className={cn(
        'flex items-center gap-0.5 text-xs px-1 py-0.5 rounded transition-colors',
        sortField === field ? 'text-foreground font-medium' : 'text-muted-foreground hover:text-foreground'
      )}
    >
      {label}
      {sortField === field
        ? sortDir === 'desc' ? <ChevronDown className="size-3" /> : <ChevronUp className="size-3" />
        : <ChevronDown className="size-3 opacity-30" />
      }
    </button>
  )

  const formatDate = (iso: string) => {
    const d = new Date(iso)
    return d.toLocaleDateString('ko-KR', { month: 'short', day: 'numeric' })
  }

  return (
    <div className="w-72 border-r flex flex-col h-full shrink-0">
      <div className="p-3 border-b space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium">{filtered.length}개</span>
          <Button size="sm" className="h-7 text-xs" onClick={onNew}>
            <Plus className="size-3.5 mr-1" /> 새 프롬프트
          </Button>
        </div>
        <div className="relative">
          <Search className="absolute left-2 top-1/2 -translate-y-1/2 size-3.5 text-muted-foreground" />
          <Input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="검색..."
            className="pl-7 h-7 text-xs"
          />
        </div>
        <div className="flex items-center gap-1">
          <span className="text-xs text-muted-foreground mr-1">정렬:</span>
          <SortButton field="updated_at" label="최근 수정" />
          <SortButton field="title" label="이름" />
        </div>
      </div>

      <ScrollArea className="flex-1">
        {filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-40 text-muted-foreground">
            <p className="text-sm">{search ? '검색 결과 없음' : '프롬프트가 없습니다'}</p>
            {!search && (
              <Button variant="ghost" size="sm" className="mt-2 text-xs" onClick={onNew}>
                <Plus className="size-3.5 mr-1" /> 추가하기
              </Button>
            )}
          </div>
        ) : (
          <div className="divide-y">
            {filtered.map(prompt => (
              <button
                key={prompt.id}
                onClick={() => onSelect(prompt.id)}
                className={cn(
                  'w-full text-left px-3 py-2.5 transition-colors hover:bg-accent/50',
                  selectedId === prompt.id && 'bg-accent'
                )}
              >
                <div className="flex items-start gap-2">
                  <span
                    className="mt-1 size-2 rounded-full shrink-0"
                    style={{ backgroundColor: getCategoryColor(prompt.category_id) }}
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1">
                      <p className="text-sm font-medium truncate flex-1">{prompt.title || '(제목 없음)'}</p>
                      {prompt.is_favorite && <Star className="size-3 fill-yellow-400 text-yellow-400 shrink-0" />}
                    </div>
                    <p className="text-xs text-muted-foreground line-clamp-2 mt-0.5">{prompt.content}</p>
                    <p className="text-xs text-muted-foreground mt-1 opacity-60">{formatDate(prompt.updated_at)}</p>
                  </div>
                </div>
              </button>
            ))}
          </div>
        )}
      </ScrollArea>
    </div>
  )
}
