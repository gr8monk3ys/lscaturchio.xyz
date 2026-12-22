'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useCallback, useEffect, useMemo, useReducer, useRef } from 'react'
import { AnimatePresence, m, useMotionPreset, useReducedMotion } from '@/lib/motion'
import { cn } from '@/lib/utils'
import { scrollToElement } from '@/lib/smooth-scroll'
import { Keyboard } from 'lucide-react'
import type { Product } from '@/types/products'
import { useGalleryKeyboard } from '@/hooks/use-gallery-keyboard'
import { ProjectRail } from './ProjectRail'
import {
  PROJECT_CATEGORY_LABELS,
  PROJECT_STATUS_LABELS,
} from "@/lib/project-catalogue";


interface ProjectGalleryState {
  activeSlug: string
  browseMode: boolean
}

type ProjectGalleryAction =
  | { type: 'setActiveSlug'; payload: string }
  | { type: 'toggleBrowseMode' }
  | { type: 'setBrowseMode'; payload: boolean }

function projectGalleryReducer(
  state: ProjectGalleryState,
  action: ProjectGalleryAction
): ProjectGalleryState {
  switch (action.type) {
    case 'setActiveSlug':
      return state.activeSlug === action.payload ? state : { ...state, activeSlug: action.payload }
    case 'toggleBrowseMode':
      return { ...state, browseMode: !state.browseMode }
    case 'setBrowseMode':
      return state.browseMode === action.payload ? state : { ...state, browseMode: action.payload }
    default:
      return state
  }
}

export function ProjectGallery({ projects }: { projects: Product[] }): React.ReactNode {
  const reduceMotion = useReducedMotion()
  const fastTransition = useMotionPreset('fast')

  const list = useMemo(
    () => projects.filter((p) => typeof p.slug === 'string' && p.slug.length > 0) as Array<Product & { slug: string }>,
    [projects]
  )

  const [{ activeSlug: selectedSlug, browseMode }, dispatch] = useReducer(projectGalleryReducer, {
    activeSlug: list[0]?.slug ?? '',
    browseMode: false,
  })

  // Derived, not synced. When a filter removes the selected project the first
  // one in the list is active; an effect used to write that back into state,
  // which cost an extra render with a stale selection first.
  const active = useMemo(() => list.find((p) => p.slug === selectedSlug) ?? list[0], [selectedSlug, list])
  const activeSlug = active?.slug ?? ''

  const linkRefs = useRef<Record<string, HTMLAnchorElement | null>>({})
  const slugs = useMemo(() => list.map((p) => p.slug), [list])

  useEffect(() => {
    if (!browseMode) return
    if (!active?.slug) return
    const el = linkRefs.current[active.slug]
    // `block: 'nearest'` inside a scroll pane of its own: no header offset to
    // clear, and reduced motion is handled by the shared helper rather than
    // ignored, which is what this call used to do.
    if (el) scrollToElement(el, { offset: 0 })
  }, [active?.slug, browseMode])

  const handleSetSlug = useCallback((slug: string) => {
    dispatch({ type: 'setActiveSlug', payload: slug })
  }, [])

  const handleToggleBrowse = useCallback(() => {
    dispatch({ type: 'toggleBrowseMode' })
  }, [])

  const handleExitBrowse = useCallback(() => {
    dispatch({ type: 'setBrowseMode', payload: false })
  }, [])

  useGalleryKeyboard({
    activeSlug,
    browseMode,
    linkRefs,
    slugs,
    onSetSlug: handleSetSlug,
    onToggleBrowse: handleToggleBrowse,
    onExitBrowse: handleExitBrowse,
  })

  if (list.length === 0) {
    return (
      <div className="border-y border-border py-16 text-center">
        <p className="text-lg font-medium">No projects match your filters.</p>
        <p className="mt-1 text-sm text-muted-foreground">Try a different category or clear filters.</p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        {/* Shown only where hovering and a B key exist.
            This instructed every phone to "Hover to preview · press B to
            keyboard-browse", beside a "Browse mode" button with a keyboard
            glyph — three affordances a touch device does not have, announced
            as if it did. `(hover: hover)` and `(pointer: fine)` are the media
            queries that actually describe a mouse, so Tailwind's `can-hover`
            variant gates the hint on the capability it describes rather than
            on a width, which is what `sm:` would have guessed at. Tapping a
            card still previews it; the copy simply stops naming a gesture the
            reader hasn't got. */}
        <div className="label-mono hidden can-hover:block">
          Hover to preview, or press <span className="text-foreground">B</span> to keyboard-browse
        </div>
        <button
          type="button"
          onClick={handleToggleBrowse}
          className={cn(
            'label-mono hidden can-hover:inline-flex items-center justify-center gap-2 border px-4 py-2 transition-colors',
            browseMode
              ? 'border-primary text-primary'
              : 'border-border text-muted-foreground hover:text-foreground'
          )}
          aria-pressed={browseMode}
        >
          <Keyboard className="h-4 w-4" />
          Browse mode
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_380px] gap-8">
        <div className="grid grid-cols-1 gap-x-8 gap-y-12 sm:grid-cols-2">
          <AnimatePresence mode="popLayout" initial={false}>
            {list.map((project, index) => {
              const isActive = project.slug === activeSlug
              return (
                <m.div
                  key={project.slug}
                  layout
                  initial={reduceMotion ? undefined : { opacity: 0, y: 10 }}
                  animate={reduceMotion ? undefined : { opacity: 1, y: 0 }}
                  exit={reduceMotion ? undefined : { opacity: 0, y: -10 }}
                  transition={fastTransition}
                >
                  <ProjectGalleryCard
                    project={project}
                    isActive={isActive}
                    priority={index === 0}
                    onActivate={() => dispatch({ type: 'setActiveSlug', payload: project.slug })}
                    setRef={(el) => {
                      linkRefs.current[project.slug] = el
                    }}
                  />
                </m.div>
              )
            })}
          </AnimatePresence>
        </div>

        {/* `aria-hidden`: this is a visual echo, not new content.
            The rail shows whichever card is hovered or focused, so everything
            in it is already in the list beside it — and it had no name and no
            live region, which meant assistive tech met an unnamed panel whose
            contents silently changed. A preview of content that is already
            announced is decoration. */}
        <aside aria-label="Selected project" className="hidden lg:block">
          <div className="sticky top-24">
            <ProjectRail project={active} />
          </div>
        </aside>
      </div>

      <div className="lg:hidden">
        <ProjectRail project={active} compact />
      </div>
    </div>
  )
}

function ProjectGalleryCard({
  project,
  isActive,
  priority,
  onActivate,
  setRef,
}: {
  project: Product & { slug: string }
  isActive: boolean
  priority: boolean
  onActivate: () => void
  setRef: (el: HTMLAnchorElement | null) => void
}): React.ReactNode {
  const reduceMotion = useReducedMotion()
  const shared = !reduceMotion

  return (
    <Link
      href={`/projects/${project.slug}`}
      ref={setRef}
      onMouseEnter={onActivate}
      onFocus={onActivate}
      className={cn(
        'group block border-t-2 pt-4 transition-colors',
        isActive ? 'border-primary' : 'border-foreground hover:border-primary'
      )}
      aria-current={isActive ? 'true' : undefined}
    >
      <div className="relative aspect-16/10 overflow-hidden bg-muted">
        <m.div
          layoutId={shared ? `project-cover-${project.slug}` : undefined}
          className="absolute inset-0"
        >
          <Image
            src={project.thumbnail}
            alt={project.title}
            fill
            className="object-cover"
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 360px"
            priority={priority}
          />
        </m.div>
        {/* No scrim, and no type over the cover. The caption used to sit on a
            dark gradient because the screenshots run from near-white to
            near-black and theme-coloured text over them was unreadable half the
            time. With the caption moved off the image, the gradient overlay
            goes too. */}
      </div>

      <div className="pt-4">
        {/* The claim leads; the product name is a wall label under it. "Cocoon"
            tells a visitor nothing, "Lower the sensory load of the web" tells
            them whether to click. */}
        <m.div layoutId={shared ? `project-title-${project.slug}` : undefined}>
          {/* h2, not h3: each card is a top-level section of this page, and an
              h3 under the page h1 skipped a level with no h2 to hold it. */}
          {/* The name leads the *accessible* name; the claim still leads the
              page.
              Two reviews made the same complaint: eighteen sibling `h2`s whose
              text is each project's thesis, so a heading rotor reads eighteen
              sentences and never a product name — "Decide what merges without
              a human" with `merge-gate` in the label underneath.
              The obvious fix is to swap them, and that is wrong: leading with
              the claim is a deliberate editorial choice this codebase states
              out loud ("the claim, then the name as a label"). So the visible
              composition is untouched and the heading gains a screen-reader
              prefix, which is the half that was actually broken. ⌘F already
              worked, because the name is visible in the row below. */}
          <h2 className="text-card-title text-balance transition-colors group-hover:text-primary">
            {project.thesis ? (
              <span className="sr-only">{project.title}: </span>
            ) : null}
            {project.thesis ?? project.title}
          </h2>
        </m.div>

        <p className="label-mono mt-2 flex flex-wrap items-center gap-x-3 gap-y-1">
          <span className="text-foreground">{project.title}</span>
          {[
            ...(project.categories || []).slice(0, 1).map((c) => PROJECT_CATEGORY_LABELS[c]),
            ...(project.status ? [PROJECT_STATUS_LABELS[project.status]] : []),
          ].map((bit) => (
            <span key={bit} className="text-muted-foreground">
              {bit}
            </span>
          ))}
        </p>

        <p className="text-lede mt-3 line-clamp-3 text-muted-foreground">{project.description}</p>
      </div>
    </Link>
  )
}
