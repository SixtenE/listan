'use client'

import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Textarea } from '@/components/ui/textarea'
import { api } from '@/convex/_generated/api'
import { Id } from '@/convex/_generated/dataModel'
import { useAction } from 'convex/react'
import { Loader2, Sparkles } from 'lucide-react'
import { FormEvent, useState } from 'react'
import { toast } from 'sonner'

interface PasteItemsDialogProps {
  clerkId: string
  listId: string
}

export default function PasteItemsDialog({ clerkId, listId }: PasteItemsDialogProps) {
  const addItemsFromText = useAction(api.ai.addItemsFromText)
  const [open, setOpen] = useState(false)
  const [text, setText] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const trimmedText = text.trim()
    if (!trimmedText || isSubmitting) {
      return
    }

    setIsSubmitting(true)
    try {
      const { addedCount } = await addItemsFromText({
        clerkId,
        listId: listId as Id<'lists'>,
        text: trimmedText,
      })

      if (addedCount === 0) {
        toast.info('No new items found in that text.')
      } else {
        toast.success(
          addedCount === 1 ? '1 item added to the list.' : `${addedCount} items added to the list.`,
        )
        setText('')
        setOpen(false)
      }
    } catch {
      toast.error("Couldn't read items from that text. Please try again.")
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (isSubmitting) return
        setOpen(nextOpen)
      }}
    >
      <DialogTrigger asChild>
        <Button
          type="button"
          size="icon-sm"
          variant="outline"
          aria-label="Add items from pasted text"
        >
          <Sparkles />
        </Button>
      </DialogTrigger>
      <DialogContent>
        <form onSubmit={handleSubmit} className="flex min-w-0 flex-col gap-6">
          <DialogHeader>
            <DialogTitle>Add items from a message</DialogTitle>
            <DialogDescription>
              Paste a text or iMessage and AI will pick out the items and add them to your list.
            </DialogDescription>
          </DialogHeader>
          <Textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder={'e.g. "Can you grab milk, a dozen eggs and some bread on your way home?"'}
            className="max-h-64 min-h-32 resize-none"
            disabled={isSubmitting}
            autoFocus
          />
          <DialogFooter>
            <DialogClose asChild>
              <Button type="button" variant="ghost" disabled={isSubmitting}>
                Cancel
              </Button>
            </DialogClose>
            <Button type="submit" disabled={!text.trim() || isSubmitting}>
              {isSubmitting ? (
                <>
                  <Loader2 className="size-4 animate-spin" />
                  Adding items…
                </>
              ) : (
                <>
                  <Sparkles className="size-4" />
                  Add items
                </>
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
