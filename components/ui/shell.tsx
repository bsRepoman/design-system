"use client"

import * as React from "react"
import { BellIcon, ChevronDownIcon, ChevronRightIcon, MenuIcon, Trash2Icon, XIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet"
import {
  Sidebar, SidebarContent, SidebarFooter, SidebarGroup, SidebarGroupContent,
  SidebarGroupLabel, SidebarHeader, SidebarInset, SidebarMenu, SidebarMenuAction, SidebarMenuBadge,
  SidebarMenuButton, SidebarMenuItem, SidebarMenuSub, SidebarMenuSubButton, SidebarMenuSubItem,
  SidebarProvider, SidebarRail, SidebarSeparator, SidebarTrigger, useSidebar,
} from "@/components/ui/sidebar"
import { useIsPhone, useIsWide } from "@/hooks/use-phone"
import { cn } from "@/lib/utils"

/**
 * The app frame every app shares, promoted from PBJ Chalet and the App Starter, which each
 * kept a copy (UX Designer Decisions (48), (54), (55)).
 *
 * Desktop: the collapsible Sidebar, and a 56px top bar with the page title, an optional
 * period control, page chrome, the primary action and the reserved notification bell.
 *
 * Below 480px the bar IS the page header: a 44px menu button, the title at 24px, at most one
 * period control, at most one `headerAction` as a 44px icon button (ghost, or `outlined`), and
 * the bell. Anything else (`headerRight`) moves to the page's first line, and so does the
 * period when the row can't fit (55). The nav opens over the page, leaving a 72px strip (54, 91, 92), and the `primaryAction` floats bottom
 * right (48). A page drops its own card title there; `useShellPhone()` tells it when.
 */
type ShellNavItem = {
  key: string
  label: string
  icon: React.ElementType
  /** A surface that exists in the plan and not yet in the app: shown, marked, inert.
   *  Hiding it would make the app look finished when it is not. */
  soon?: boolean
  /** Entries nested under this one, such as a page's saved views (UX Designer Decisions
   *  (71)). Each is its own `key` for `active` and `onNavigate`. */
  children?: ShellNavChild[]
  /** With `onToggle`, the item's children fold: a chevron beside it shows or hides them, and
   *  the label still navigates. The app keeps the state (UX Designer Decisions (101)). Unset
   *  `onToggle`, children always show. */
  expanded?: boolean
  onToggle?: () => void
  /** A heading the item sits under, such as "Entities" (UX Designer Decisions (101)).
   *  Consecutive items with the same `group` share one heading, and a separator closes the
   *  group. */
  group?: string
  /** A count, such as expenses waiting for review (UX Designer Decisions (94)): an accent
   *  pill at the row's right end in the expanded sidebar and the phone nav, on the icon's
   *  top-right corner in the collapsed rail (161). Hidden at 0 or unset; "99+" above 99. */
  badge?: number
}

const count = (n: number) => n > 99 ? "99+" : n

/** The item's icon. On a desktop its `badge` rides the icon only while the sidebar is collapsed
 *  to the rail; expanded, the count is the row's `NavCount` (161). The phone nav has no rail,
 *  so its icons carry none. Screen readers get the count after the label. */
function NavIcon({ item, phone }: { item: ShellNavItem; phone?: boolean }) {
  const n = item.badge ?? 0
  return (
    <span className="relative inline-flex shrink-0">
      {phone ? <item.icon className="size-[22px]" strokeWidth={1.75} /> : <item.icon />}
      {n > 0 && !phone && (
        <span aria-hidden
              className={cn("absolute hidden items-center justify-center rounded-full bg-primary font-semibold leading-none",
                            "text-primary-foreground tabular-nums ring-2 group-data-[collapsible=icon]:flex",
                            "ring-sidebar -top-1.5 -right-1.5 h-4 min-w-4 px-1 text-10")}>
          {count(n)}
        </span>
      )}
    </span>
  )
}

/** The `badge` as an accent pill at the row's right end (UX Designer Decisions (161)): the
 *  expanded sidebar's SidebarMenuBadge, which hides itself in the rail, or the phone nav's. */
function NavCount({ item, phone }: { item: ShellNavItem; phone?: boolean }) {
  const n = item.badge ?? 0
  if (n <= 0) return null
  if (phone) {
    return (
      <span aria-hidden className="flex h-6 min-w-6 items-center justify-center rounded-full bg-primary px-2 text-sm font-semibold text-primary-foreground tabular-nums">
        {count(n)}
      </span>
    )
  }
  return (
    <SidebarMenuBadge aria-hidden
                      className="rounded-full bg-primary px-1.5 text-xs font-semibold text-primary-foreground peer-hover/menu-button:text-primary-foreground peer-data-active/menu-button:text-primary-foreground">
      {count(n)}
    </SidebarMenuBadge>
  )
}
/** The nav split into runs of consecutive items sharing a `group` (undefined for none). */
function runs(nav: ShellNavItem[]) {
  const out: { group?: string; items: ShellNavItem[] }[] = []
  for (const i of nav) {
    const last = out[out.length - 1]
    if (last && last.group === i.group) last.items.push(i)
    else out.push({ group: i.group, items: [i] })
  }
  return out
}
const folds = (i: ShellNavItem) => !!i.onToggle && !!i.children?.length
const shows = (i: ShellNavItem) => !!i.children?.length && (!i.onToggle || i.expanded !== false)

const badgeText = (i: ShellNavItem) => (i.badge ?? 0) > 0 ? <span className="sr-only"> ({i.badge})</span> : null

/** A nested nav entry. `onDelete` adds a bin that appears on hover, on a desktop only: a
 *  phone has no hover, so a page offers delete in its own footer there. */
type ShellNavChild = { key: string; label: string; onDelete?: () => void }

type ShellAction = {
  label: string
  icon: React.ElementType
  onClick: () => void
  /** Phone header only: draw the 44px icon button with a border and fill, so a creating
   *  action reads as a button beside the bell (UX Designer Decisions (90)). Ghost when unset. */
  outlined?: boolean
  /** The action is waiting on the viewer (results to review, a sign-in needed): drawn in the
   *  accent, in the phone header and the desktop bar. */
  attention?: boolean
}

const ATTENTION = "border-primary bg-primary/10 text-primary hover:bg-primary/15 hover:text-primary dark:border-primary dark:bg-primary/15"

type ShellProps = {
  brand: { icon: React.ReactNode; name: string; sub?: string; navKey?: string }
  nav: ShellNavItem[]
  /** Settings and the like, at the foot of the nav. */
  footer?: ShellNavItem[]
  active: string
  onNavigate: (key: string) => void
  title: string
  period?: React.ReactNode
  /** Page-level chrome (sync state, a secondary control): the top bar on a desktop, the
   *  page's first line on a phone. */
  headerRight?: React.ReactNode
  /** The page's one header action: a labelled button on a desktop, a 44px icon button on
   *  a phone. */
  headerAction?: ShellAction
  /** Opt-in, for the app's one primary task only, one per page: in the top bar on a
   *  desktop, floating bottom right on a phone (48). */
  primaryAction?: ShellAction
  /** Phone only: shown in the header in place of `title`, for a page whose title is itself a
   *  control (a saved view renamed in place, UX Designer Decisions (71)). Keep it one line at
   *  the header's 24px; `title` still names the page everywhere else. */
  phoneTitle?: React.ReactNode
  /** Phone only: a bar pinned to the bottom of the screen for the page's own actions (a saved
   *  view's bin, Revert and Save, (71)). The floating primary action sits above it and the
   *  content leaves room for both, so neither covers the other or the last row. */
  phoneFooter?: React.ReactNode
  children: React.ReactNode
}

const ShellPhoneContext = React.createContext(false)

/** True when the shell is in its phone layout, so a page can drop its card's title row. */
function useShellPhone() {
  return React.useContext(ShellPhoneContext)
}

function Shell(props: ShellProps) {
  const isPhone = useIsPhone()
  return (
    <ShellPhoneContext.Provider value={isPhone}>
      <SidebarProvider style={{ "--shell-header": isPhone ? "3.75rem" : "3.5rem" } as React.CSSProperties}>
        {isPhone ? <PhoneFrame {...props} /> : <DesktopFrame {...props} />}
      </SidebarProvider>
    </ShellPhoneContext.Provider>
  )
}

/* ---------------------------------------------------------------------------------- */

/** Separate from the frame because useSidebar() only resolves below SidebarProvider. */
function DesktopNav({ brand, nav, footer = [], active, onNavigate }: ShellProps) {
  const { setOpenMobile, open } = useSidebar()
  const go = (k: string) => { setOpenMobile(false); onNavigate(k) }
  const item = (i: ShellNavItem) => (
    <SidebarMenuItem key={i.key}>
      {/* aria-disabled, not disabled: SidebarMenuButton renders through useRender and drops
          a `disabled` prop, while its own styles key off aria-disabled. */}
      <SidebarMenuButton isActive={i.key === active || (!!i.children?.some((c) => c.key === active) && (!open || !shows(i)))}
                         tooltip={i.label}
                         aria-disabled={i.soon || undefined}
                         onClick={i.soon ? undefined : () => go(i.key)}>
        <NavIcon item={i} />
        <span>{i.label}{badgeText(i)}</span>
      </SidebarMenuButton>
      <NavCount item={i} />
      {i.soon && (
        <SidebarMenuBadge className="text-10 tracking-wide text-muted-foreground uppercase">soon</SidebarMenuBadge>
      )}
      {folds(i) && (
        <SidebarMenuAction aria-label={`${shows(i) ? "Hide" : "Show"} ${i.label} views`} aria-expanded={shows(i)}
                           onClick={i.onToggle} className="text-muted-foreground">
          {shows(i) ? <ChevronDownIcon /> : <ChevronRightIcon />}
        </SidebarMenuAction>
      )}
      {shows(i) && (
        <SidebarMenuSub>
          {(i.children ?? []).map((c) => (
            <SidebarMenuSubItem key={c.key}>
              <SidebarMenuSubButton render={<button type="button" />} isActive={c.key === active}
                                    aria-current={c.key === active ? "page" : undefined}
                                    onClick={() => go(c.key)}
                                    className={cn("w-full text-left", c.onDelete && "pr-7")}>
                <span>{c.label}</span>
              </SidebarMenuSubButton>
              {c.onDelete && (
                <button type="button" aria-label={`Delete ${c.label}`} onClick={c.onDelete}
                        className="absolute top-1/2 right-1 flex size-5 -translate-y-1/2 items-center justify-center rounded-md
                                   text-muted-foreground opacity-0 outline-hidden hover:text-destructive
                                   focus-visible:opacity-100 focus-visible:ring-2 focus-visible:ring-sidebar-ring
                                   group-hover/menu-sub-item:opacity-100 group-focus-within/menu-sub-item:opacity-100">
                  <Trash2Icon className="size-3.5" />
                </button>
              )}
            </SidebarMenuSubItem>
          ))}
        </SidebarMenuSub>
      )}
    </SidebarMenuItem>
  )
  return (
    // The sidebar is tinted under an accent (UX (148)), so its grey text takes the header's darker grey.
    <Sidebar collapsible="icon" className="[--muted-foreground:var(--header-muted-foreground)]">
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="lg" className="h-auto py-1.5" onClick={() => go(brand.navKey ?? nav[0]?.key ?? "")}>
              <span className={cn(TILE, "size-7 rounded-md [--brand-tile-bg:color-mix(in_oklab,var(--primary)_14%,var(--sidebar))]")}>
                {brand.icon}
              </span>
              <span className="flex min-w-0 flex-col leading-tight">
                <span className="truncate font-semibold">{brand.name}</span>
                {brand.sub && <span className="truncate text-xs font-normal text-muted-foreground">{brand.sub}</span>}
              </span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        {runs(nav).map((r, n, all) => (
          <React.Fragment key={r.group ?? `run-${n}`}>
            <SidebarGroup className={cn(n > 0 && "pt-0", n < all.length - 1 && "pb-0")}>
              {r.group && <SidebarGroupLabel>{r.group}</SidebarGroupLabel>}
              <SidebarGroupContent>
                <SidebarMenu>{r.items.map(item)}</SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
            {r.group && n < all.length - 1 && <SidebarSeparator className="my-2" />}
          </React.Fragment>
        ))}
      </SidebarContent>
      {footer.length > 0 && (
        <SidebarFooter>
          <SidebarMenu>{footer.map(item)}</SidebarMenu>
        </SidebarFooter>
      )}
      <SidebarRail />
    </Sidebar>
  )
}

function Bell({ className }: { className?: string }) {
  // Reserved for the Task and Notification System. Inert until it exists: the dashed border
  // is what says "reserved" rather than "broken".
  return (
    <Button variant="outline" size="icon" disabled aria-label="Notifications — not yet available"
            className={cn("shrink-0 border-dashed text-muted-foreground/60", className)}>
      <BellIcon />
    </Button>
  )
}

function DesktopFrame(props: ShellProps) {
  const { title, period, headerRight, headerAction, primaryAction, children } = props
  return (
    <>
      <DesktopNav {...props} />
      {/* min-w-0: without it the inset's min-width is its content's, and a wide table
          refuses to shrink into the space left of the sidebar. */}
      <SidebarInset className="min-w-0">
        <header className="sticky top-0 z-20 flex h-14 shrink-0 items-center gap-2 border-b border-border
                           bg-background/95 px-4 backdrop-blur supports-[backdrop-filter]:bg-background/60">
          <SidebarTrigger />
          <Separator orientation="vertical" className="h-4" />
          <span className="text-sm font-medium">{title}</span>
          {period}
          <div className="ml-auto flex min-w-0 items-center gap-3">
            {headerRight}
            {headerAction && (
              <Button variant="outline" onClick={headerAction.onClick}
                      className={headerAction.attention ? ATTENTION : undefined}>
                <headerAction.icon />{headerAction.label}
              </Button>
            )}
            {primaryAction && (
              <Button onClick={primaryAction.onClick}>
                <primaryAction.icon />{primaryAction.label}
              </Button>
            )}
            <Bell />
          </div>
        </header>
        <div className="min-w-0 flex-1 p-6">{children}</div>
      </SidebarInset>
    </>
  )
}

/** (147): the brand tile, an accent outline around a 14% accent tint (D2, UX (146)).
 *  Each site sets --brand-tile-bg from the surface the tile sits on, so the tile is opaque; an
 *  app's mark draws in the accent (currentColor) and cuts its details out in var(--brand-tile-bg). */
const TILE = "flex shrink-0 items-center justify-center bg-(--brand-tile-bg) text-primary shadow-[inset_0_0_0_1.5px_var(--primary)]"

/* ---------------------------------------------------------------------------------- */

function PhoneFrame(props: ShellProps) {
  const { title, phoneTitle, period, headerRight, headerAction, primaryAction, phoneFooter, children } = props
  const [navOpen, setNavOpen] = React.useState(false)
  const header = React.useRef<HTMLElement>(null)
  const periodBox = React.useRef<HTMLSpanElement>(null)
  const spacer = React.useRef<HTMLSpanElement>(null)
  const periodWidth = React.useRef(0)
  const [periodDrops, setPeriodDrops] = React.useState(false)

  // (55): the header measures itself. If the period doesn't fit, it leads the page's first
  // line instead; it comes back when the spare room would hold it again. The title, action
  // and bell never shrink or move.
  React.useLayoutEffect(() => {
    const h = header.current
    if (!h || !period) return
    const check = () => {
      if (!periodDrops) {
        if (h.scrollWidth > h.clientWidth + 0.5) {
          periodWidth.current = (periodBox.current?.offsetWidth ?? 0) + 4
          setPeriodDrops(true)
        }
      } else if ((spacer.current?.offsetWidth ?? 0) >= periodWidth.current) {
        setPeriodDrops(false)
      }
    }
    check()
    const ro = new ResizeObserver(check)
    ro.observe(h)
    return () => ro.disconnect()
  }, [period, periodDrops, title, phoneTitle, headerAction])

  const firstLine = (periodDrops && period) || headerRight
  return (
    <>
      <SidebarInset className="min-w-0">
        <header ref={header}
                className="sticky top-0 z-20 flex h-15 shrink-0 items-center gap-1 overflow-hidden border-b border-border
                           bg-header-tint/95 py-2 pr-2 pl-1 backdrop-blur supports-[backdrop-filter]:bg-header-tint/60
                           [--muted-foreground:var(--header-muted-foreground)]">
          {/* (147): the header carries a faint accent tint and an accent menu button. */}
          <Button variant="ghost" size="icon" aria-label="Open navigation" aria-expanded={navOpen}
                  onClick={() => setNavOpen(true)}
                  className="size-11 shrink-0 text-primary hover:text-primary [&_svg:not([class*='size-'])]:size-[22px]">
            <MenuIcon />
          </Button>
          {phoneTitle
            ? <div className="ml-0.5 flex min-w-0 shrink items-center">{phoneTitle}</div>
            : <h1 className="ml-0.5 shrink-0 text-2xl leading-none font-semibold tracking-tight whitespace-nowrap">{title}</h1>}
          {period && !periodDrops && <span ref={periodBox} className="ml-1.5 shrink-0">{period}</span>}
          <span ref={spacer} className="min-w-0 flex-1" />
          {headerAction && (
            <Button variant={headerAction.outlined || headerAction.attention ? "outline" : "ghost"} size="icon"
                    aria-label={headerAction.label} onClick={headerAction.onClick}
                    className={cn("size-11 shrink-0 [&_svg:not([class*='size-'])]:size-[22px]",
                                  headerAction.attention && ATTENTION)}>
              <headerAction.icon />
            </Button>
          )}
          <Bell className="size-10" />
        </header>
        {firstLine && (
          <div className="flex flex-wrap items-center gap-2 px-3 pt-3">
            {periodDrops && period}
            {headerRight}
          </div>
        )}
        {/* Room under the content for the floating action and the page footer, so neither
            covers the last row. */}
        <div className={cn("min-w-0 flex-1 p-3", primaryAction && "pb-24", phoneFooter && (primaryAction ? "pb-40" : "pb-20"))}>
          {children}
        </div>
      </SidebarInset>

      {phoneFooter && (
        <div data-slot="shell-phone-footer"
             className="fixed inset-x-0 bottom-0 z-20 flex items-center gap-2 border-t border-border bg-card px-3 pt-2.5
                        pb-[max(0.75rem,env(safe-area-inset-bottom))]">
          {phoneFooter}
        </div>
      )}
      {primaryAction && (
        <Button onClick={primaryAction.onClick}
                className={cn("fixed right-4 z-30 h-13 rounded-full px-5 text-15 shadow-lg [&_svg:not([class*='size-'])]:size-5",
                              phoneFooter ? "bottom-[calc(4.5rem+env(safe-area-inset-bottom))]" : "bottom-6")}>
          <primaryAction.icon />{primaryAction.label}
        </Button>
      )}

      <PhoneNav {...props} open={navOpen} onOpenChange={setNavOpen} />
    </>
  )
}

/** (54): the nav on a phone. 52px rows, 18px labels, the close button where the menu button
 *  was, the footer items at the foot; choosing a surface closes it. (91), (92): it stops 72px
 *  short of the right edge, so the page shows there and a tap on that strip (the backdrop)
 *  closes it; its background is --nav-sheet, lifted in dark and white in light, neutral under every
 *  accent; only the brand row takes the header's tint (147). */
function PhoneNav({ brand, nav, footer = [], active, onNavigate, open, onOpenChange }:
  ShellProps & { open: boolean; onOpenChange: (open: boolean) => void }) {
  const go = (k: string) => { onOpenChange(false); onNavigate(k) }
  const row = (i: ShellNavItem) => (
    <li key={i.key}>
      <div className="relative">
        <button type="button" disabled={i.soon} aria-current={i.key === active ? "page" : undefined}
                onClick={() => go(i.key)}
                className={cn("flex h-13 w-full items-center gap-3.5 rounded-lg px-3.5 text-left text-lg",
                              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                              i.key === active || (!shows(i) && i.children?.some((c) => c.key === active))
                                ? "bg-nav-sheet-accent font-semibold" : "hover:bg-nav-sheet-accent/60",
                              i.soon && "text-muted-foreground", folds(i) && "pr-14")}>
          <NavIcon item={i} phone />
          <span className="flex-1">{i.label}{badgeText(i)}</span>
          <NavCount item={i} phone />
          {i.soon && <span className="text-11 tracking-wider text-muted-foreground uppercase">soon</span>}
        </button>
        {folds(i) && (
          <button type="button" aria-label={`${shows(i) ? "Hide" : "Show"} ${i.label} views`} aria-expanded={shows(i)}
                  onClick={i.onToggle}
                  className="absolute top-1/2 right-1 flex size-11 -translate-y-1/2 items-center justify-center rounded-lg
                             text-muted-foreground hover:bg-nav-sheet-accent/60 focus-visible:outline-none focus-visible:ring-2
                             focus-visible:ring-ring">
            {shows(i) ? <ChevronDownIcon className="size-5" /> : <ChevronRightIcon className="size-5" />}
          </button>
        )}
      </div>
      {shows(i) && (
        <ul className="flex flex-col gap-0.5 pt-0.5">
          {(i.children ?? []).map((c) => (
            <li key={c.key}>
              <button type="button" aria-current={c.key === active ? "page" : undefined} onClick={() => go(c.key)}
                      className={cn("flex h-11 w-full items-center rounded-lg pr-3.5 pl-[3.25rem] text-left text-base",
                                    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                                    c.key === active ? "bg-nav-sheet-accent font-semibold" : "text-muted-foreground hover:bg-nav-sheet-accent/60")}>
                <span className="truncate">{c.label}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </li>
  )
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="left" showCloseButton={false}
                    className="gap-0 bg-nav-sheet p-0 text-sidebar-foreground data-[side=left]:w-[calc(100%-4.5rem)] data-[side=left]:max-w-none
                               data-[side=left]:border-sidebar-border data-[side=left]:sm:max-w-none">
        {/* (147): the brand row takes the header's tint; the sheet below stays neutral. No ×:
            the strip and Escape close the nav, and the close button shows only on keyboard focus. */}
        <div className="flex h-15 items-center gap-2.5 border-b border-sidebar-border bg-header-tint py-2 pr-2 pl-4
                        [--muted-foreground:var(--header-muted-foreground)]">
          <span className={cn(TILE, "size-9 rounded-lg [--brand-tile-bg:color-mix(in_oklab,var(--primary)_14%,var(--header-tint))]")}>
            {brand.icon}
          </span>
          <div className="min-w-0 flex-1 leading-tight">
            <SheetTitle className="truncate text-2xl font-semibold">{brand.name}</SheetTitle>
            {brand.sub && <div className="truncate text-13 text-muted-foreground">{brand.sub}</div>}
          </div>
          <Button variant="ghost" size="icon" aria-label="Close navigation" onClick={() => onOpenChange(false)}
                  className="sr-only shrink-0 focus-visible:not-sr-only focus-visible:size-11 [&_svg:not([class*='size-'])]:size-[22px]">
            <XIcon />
          </Button>
        </div>
        <nav aria-label="Main" className="flex min-h-0 flex-1 flex-col overflow-y-auto">
          <div className="p-2">
            {runs(nav).map((r, n, all) => (
              <React.Fragment key={r.group ?? `run-${n}`}>
                {r.group && <div className="px-3.5 pt-3 pb-1 text-13 font-medium text-muted-foreground">{r.group}</div>}
                <ul className="flex flex-col gap-0.5">{r.items.map(row)}</ul>
                {r.group && n < all.length - 1 && <div className="mx-3.5 my-2 h-px bg-sidebar-border" />}
              </React.Fragment>
            ))}
          </div>
          {footer.length > 0 && (
            <ul className="mt-auto flex flex-col gap-0.5 border-t border-sidebar-border p-2 pb-5">{footer.map(row)}</ul>
          )}
        </nav>
      </SheetContent>
    </Sheet>
  )
}

export { Shell, useShellPhone, useIsPhone, useIsWide }
export type { ShellProps, ShellNavItem, ShellNavChild, ShellAction }
