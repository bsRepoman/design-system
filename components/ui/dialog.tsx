"use client"

import * as React from "react"
import { Dialog as DialogPrimitive } from "@base-ui/react/dialog"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { ChevronLeftIcon, XIcon } from "lucide-react"

function Dialog({ ...props }: DialogPrimitive.Root.Props) {
  return <DialogPrimitive.Root data-slot="dialog" {...props} />
}

function DialogTrigger({ ...props }: DialogPrimitive.Trigger.Props) {
  return <DialogPrimitive.Trigger data-slot="dialog-trigger" {...props} />
}

function DialogPortal({ ...props }: DialogPrimitive.Portal.Props) {
  return <DialogPrimitive.Portal data-slot="dialog-portal" {...props} />
}

function DialogClose({ ...props }: DialogPrimitive.Close.Props) {
  return <DialogPrimitive.Close data-slot="dialog-close" {...props} />
}

function DialogOverlay({
  className,
  ...props
}: DialogPrimitive.Backdrop.Props) {
  return (
    <DialogPrimitive.Backdrop
      data-slot="dialog-overlay"
      className={cn(
        "fixed inset-0 isolate z-50 bg-black/10 duration-100 supports-backdrop-filter:backdrop-blur-xs data-open:animate-in data-open:fade-in-0 data-closed:animate-out data-closed:fade-out-0",
        className
      )}
      {...props}
    />
  )
}

/**
 * A modal dialog or lightbox. Its 1px stroke is the full foreground colour, not a faint
 * ring: every modal stands clearly off the dimmed page (UX Designer Decisions (60), from PBJ
 * Chalet's Statement lightbox). A dialog that fills a phone's screen has no edge to outline
 * and turns it off with `ring-0` at that size.
 *
 * `fullScreen` is for a dialog that edits or shows one thing (UX Designer Decisions (98),
 * (108)): below 480px it fills the screen and drops the ×; at every width it is a column of
 * `DialogBar`, a scrolling `DialogBody` and a `DialogFooter` that stays put. Its × is drawn as
 * tall as the bar's 24px title and centred on that line (UX (175)); a lucide × fills half its box.
 */
function DialogContent({
  className,
  children,
  showCloseButton = true,
  fullScreen = false,
  ...props
}: DialogPrimitive.Popup.Props & {
  showCloseButton?: boolean
  fullScreen?: boolean
}) {
  return (
    <DialogPortal>
      <DialogOverlay />
      <DialogPrimitive.Popup
        data-slot="dialog-content"
        className={cn(
          "fixed top-1/2 left-1/2 z-50 grid w-full max-w-[calc(100%-2rem)] -translate-x-1/2 -translate-y-1/2 gap-4 rounded-xl bg-background p-4 dark:bg-popover text-sm text-popover-foreground ring-1 ring-foreground dark:ring-foreground/25 duration-100 outline-none sm:max-w-sm data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95",
          fullScreen &&
            "flex max-h-[92dvh] flex-col gap-0 overflow-hidden p-0 sm:max-w-lg max-[479px]:top-0 max-[479px]:left-0 max-[479px]:h-dvh max-[479px]:max-h-none max-[479px]:max-w-none max-[479px]:translate-x-0 max-[479px]:translate-y-0 max-[479px]:rounded-none max-[479px]:ring-0 [&_[data-slot=dialog-footer]]:m-0 [&_[data-slot=dialog-footer]]:rounded-none",
          className
        )}
        {...props}
      >
        {children}
        {showCloseButton && (
          <DialogPrimitive.Close
            data-slot="dialog-close"
            render={
              <Button
                variant="ghost"
                className={cn(
                  "absolute top-2 right-2 max-[479px]:size-11 max-[479px]:[&_svg:not([class*='size-'])]:size-6",
                  fullScreen &&
                    "top-2.5 right-2.5 size-10 max-[479px]:hidden [&_svg:not([class*='size-'])]:size-8"
                )}
                size="icon-sm"
              />
            }
          >
            <XIcon strokeWidth={fullScreen ? 1.75 : 2} />
            <span className="sr-only">Close</span>
          </DialogPrimitive.Close>
        )}
      </DialogPrimitive.Popup>
    </DialogPortal>
  )
}

function DialogHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="dialog-header"
      className={cn("flex flex-col gap-2", className)}
      {...props}
    />
  )
}

/**
 * The header of a `fullScreen` dialog. On a phone, ‹ at the left closes it; give `onBack` when
 * back means something else, such as leaving an edit for the view. `action` sits at the title's
 * right. A title alone is a page title; with a `description` under it, it stays small. The ‹ is
 * in the accent, like the phone header's menu button (UX (147)); the bar itself stays neutral.
 */
function DialogBar({
  title,
  description,
  action,
  onBack,
  backLabel = "Back",
  className,
}: {
  title: React.ReactNode
  description?: React.ReactNode
  action?: React.ReactNode
  onBack?: () => void
  backLabel?: string
  className?: string
}) {
  const back = (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      aria-label={backLabel}
      onClick={onBack}
      className="-my-2 -ml-2 size-11 shrink-0 text-primary hover:text-primary min-[480px]:hidden [&_svg:not([class*='size-'])]:size-6"
    />
  )
  return (
    <DialogHeader
      className={cn(
        "shrink-0 flex-row items-center gap-1 border-b border-border py-4 pr-14 pl-4 md:pl-6 max-[479px]:pr-4",
        className
      )}
    >
      {onBack ? (
        React.cloneElement(back, {}, <ChevronLeftIcon />)
      ) : (
        <DialogPrimitive.Close render={back}>
          <ChevronLeftIcon />
        </DialogPrimitive.Close>
      )}
      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <DialogTitle className={description ? undefined : "truncate text-2xl leading-7"}>
          {title}
        </DialogTitle>
        {description && <DialogDescription>{description}</DialogDescription>}
      </div>
      {action}
    </DialogHeader>
  )
}

/** The part of a `fullScreen` dialog that scrolls. */
function DialogBody({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="dialog-body"
      className={cn("flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-4", className)}
      {...props}
    />
  )
}

function DialogFooter({
  className,
  showCloseButton = false,
  children,
  ...props
}: React.ComponentProps<"div"> & {
  showCloseButton?: boolean
}) {
  return (
    <div
      data-slot="dialog-footer"
      className={cn(
        "-mx-4 -mb-4 flex flex-col-reverse gap-2 rounded-b-xl border-t border-border bg-muted/50 p-4 sm:flex-row sm:justify-end",
        className
      )}
      {...props}
    >
      {children}
      {showCloseButton && (
        <DialogPrimitive.Close render={<Button variant="outline" />}>
          Close
        </DialogPrimitive.Close>
      )}
    </div>
  )
}

function DialogTitle({ className, ...props }: DialogPrimitive.Title.Props) {
  return (
    <DialogPrimitive.Title
      data-slot="dialog-title"
      className={cn(
        "font-heading text-base leading-none font-medium",
        className
      )}
      {...props}
    />
  )
}

function DialogDescription({
  className,
  ...props
}: DialogPrimitive.Description.Props) {
  return (
    <DialogPrimitive.Description
      data-slot="dialog-description"
      className={cn(
        "text-sm text-muted-foreground *:[a]:underline *:[a]:underline-offset-3 *:[a]:hover:text-foreground",
        className
      )}
      {...props}
    />
  )
}

export {
  Dialog,
  DialogBar,
  DialogBody,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogOverlay,
  DialogPortal,
  DialogTitle,
  DialogTrigger,
}
