import { useState, useEffect } from 'react'
import { Star, Copy, Trash2, Check } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { cn } from '@/lib/utils'
import { toast } from 'sonner'
import type { Prompt, Category } from '@/types'

interface Props {
  prompt: Prompt | null
  categories: Category[]
  onUpdate: (id: string, fields: Partial<Pick<Prompt, 'title' | 'content' | 'category_id' | 'is_favorite'>>) => Promise<void>
  onDelete: (id: string) => Promise<void>
}

export function PromptDetail({ prompt, categories, onUpdate, onDelete }: Props) {
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [categoryId, setCategoryId] = useState<string | null>(null)
  const [isDirty, setIsDirty] = useState(false)
  const [copied, setCopied] = useState(false)
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (prompt) {
      setTitle(prompt.title)
      setContent(prompt.content)
      setCategoryId(prompt.category_id)
      setIsDirty(false)
    }
  }, [prompt?.id])

  if (!prompt) {
    return (
      <div className="flex-1 flex items-center justify-center text-muted-foreground">
        <div className="text-center space-y-1">
          <p className="text-sm">프롬프트를 선택하세요</p>
          <p className="text-xs opacity-60">왼쪽 목록에서 프롬프트를 선택하거나 새로 만드세요</p>
        </div>
      </div>
    )
  }

  const handleSave = async () => {
    if (!isDirty) return
    setSaving(true)
    await onUpdate(prompt.id, { title, content, category_id: categoryId })
    setSaving(false)
    setIsDirty(false)
    toast.success('저장되었습니다')
  }

  const handleCopy = async () => {
    await navigator.clipboard.writeText(content)
    setCopied(true)
    toast.success('클립보드에 복사되었습니다')
    setTimeout(() => setCopied(false), 2000)
  }

  const handleFavorite = async () => {
    await onUpdate(prompt.id, { is_favorite: !prompt.is_favorite })
  }

  const handleDelete = async () => {
    await onDelete(prompt.id)
    setDeleteOpen(false)
  }

  const change = (fn: () => void) => { fn(); setIsDirty(true) }

  return (
    <div className="flex-1 flex flex-col h-full min-w-0">
      {/* 툴바 */}
      <div className="flex items-center justify-between px-4 py-2.5 border-b shrink-0">
        <div className="flex items-center gap-1">
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="sm"
                className={cn('h-8 w-8 p-0', prompt.is_favorite && 'text-yellow-500')}
                onClick={handleFavorite}
              >
                <Star className={cn('size-4', prompt.is_favorite && 'fill-yellow-400')} />
              </Button>
            </TooltipTrigger>
            <TooltipContent>{prompt.is_favorite ? '즐겨찾기 해제' : '즐겨찾기 추가'}</TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="ghost" size="sm" className="h-8 w-8 p-0" onClick={handleCopy}>
                {copied ? <Check className="size-4 text-green-500" /> : <Copy className="size-4" />}
              </Button>
            </TooltipTrigger>
            <TooltipContent>프롬프트 복사</TooltipContent>
          </Tooltip>
        </div>

        <div className="flex items-center gap-2">
          {isDirty && (
            <Button size="sm" className="h-7 text-xs" onClick={handleSave} disabled={saving}>
              {saving ? '저장 중...' : '저장'}
            </Button>
          )}
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="sm"
                className="h-8 w-8 p-0 text-muted-foreground hover:text-destructive"
                onClick={() => setDeleteOpen(true)}
              >
                <Trash2 className="size-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>삭제</TooltipContent>
          </Tooltip>
        </div>
      </div>

      {/* 본문 */}
      <ScrollArea className="flex-1">
        <div className="p-5 space-y-4 max-w-3xl">
          <div className="space-y-1.5">
            <Label className="text-xs text-muted-foreground">제목</Label>
            <Input
              value={title}
              onChange={e => change(() => setTitle(e.target.value))}
              placeholder="프롬프트 제목"
              className="text-base font-medium border-0 border-b rounded-none px-0 shadow-none focus-visible:ring-0 focus-visible:border-primary"
              onBlur={() => isDirty && handleSave()}
            />
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs text-muted-foreground">카테고리</Label>
            <div className="flex flex-wrap gap-1.5">
              <button
                onClick={() => change(() => setCategoryId(null))}
                className={cn(
                  'px-2.5 py-1 rounded-full text-xs border transition-colors',
                  categoryId === null
                    ? 'bg-foreground text-background border-foreground'
                    : 'border-border hover:bg-accent'
                )}
              >
                없음
              </button>
              {categories.map(cat => (
                <button
                  key={cat.id}
                  onClick={() => change(() => setCategoryId(cat.id))}
                  className={cn(
                    'px-2.5 py-1 rounded-full text-xs border transition-colors',
                    categoryId === cat.id
                      ? 'text-white border-transparent'
                      : 'border-border hover:bg-accent'
                  )}
                  style={categoryId === cat.id ? { backgroundColor: cat.color, borderColor: cat.color } : {}}
                >
                  {cat.name}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <Label className="text-xs text-muted-foreground">프롬프트</Label>
              <span className="text-xs text-muted-foreground">{content.length}자</span>
            </div>
            <Textarea
              value={content}
              onChange={e => change(() => setContent(e.target.value))}
              placeholder="프롬프트 내용을 입력하세요..."
              className="min-h-80 text-sm resize-none font-sans leading-relaxed"
              onBlur={() => isDirty && handleSave()}
            />
          </div>

          <p className="text-xs text-muted-foreground">
            마지막 수정: {new Date(prompt.updated_at).toLocaleString('ko-KR')}
          </p>
        </div>
      </ScrollArea>

      {/* 삭제 확인 */}
      <Dialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>프롬프트 삭제</DialogTitle>
            <DialogDescription>
              <span className="font-medium text-foreground">"{prompt.title || '(제목 없음)'}"</span>을 삭제합니다.
              이 작업은 되돌릴 수 없습니다.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteOpen(false)}>취소</Button>
            <Button variant="destructive" onClick={handleDelete}>삭제</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
