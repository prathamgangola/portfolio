import { Suspense } from 'react'
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { prototypes } from '@/projects'

/** "Try it" button + full-screen sandbox for one project's interactive prototype. */
export default function PrototypeDialog({ project }) {
  const Prototype = prototypes[project.prototype]
  if (!Prototype) return null

  return (
    <Dialog>
      <DialogTrigger asChild>
        <button className="pill" type="button" aria-label={`Try the ${project.title} prototype`}>
          Try the prototype <span aria-hidden="true">↗</span>
        </button>
      </DialogTrigger>
      <DialogContent className="lab flex h-[min(56rem,92dvh)] max-w-[min(80rem,calc(100%-1.5rem))] flex-col gap-0 p-0 sm:max-w-[min(80rem,calc(100%-3rem))]">
        <header className="shrink-0 border-b px-5 py-4 pr-14 sm:px-8">
          <p className="mono text-muted-foreground">Prototype · {project.org}</p>
          <DialogTitle className="display mt-1 text-2xl sm:text-3xl">{project.title}</DialogTitle>
          <DialogDescription className="mt-1 text-sm">{project.lede}</DialogDescription>
        </header>
        <div className="min-h-0 flex-1 overflow-y-auto px-5 py-6 sm:px-8">
          <Suspense fallback={<p className="mono text-muted-foreground" role="status">Loading prototype…</p>}>
            <Prototype tab={project.tab} />
          </Suspense>
        </div>
      </DialogContent>
    </Dialog>
  )
}
