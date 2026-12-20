import * as React from "react"

import { cn } from "@workspace/ui/lib/utils"

export type IsoconSize = 21 | 34 | 55 | 89

export type IsoconProps = {
  size?: IsoconSize
  title?: string
  className?: string
}

function IsoconFrame({
  size = 55,
  title,
  className,
  children,
}: IsoconProps & { children: React.ReactNode }) {
  const titleId = React.useId()
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden={title ? undefined : true}
      aria-labelledby={title ? titleId : undefined}
      role={title ? "img" : undefined}
      className={cn("shrink-0", className)}
    >
      {title && <title id={titleId}>{title}</title>}
      {children}
    </svg>
  )
}

/** Top-view isometric cube base shared across all icons for consistent 1px edge and 60/30/10 fills. */
function IsoBase({ accentTop = false }: { accentTop?: boolean }) {
  return (
    <g stroke="var(--icon-edge, var(--ink))" strokeWidth="1.5" strokeLinejoin="round">
      <path
        d="M32 6 L56 19 L32 32 L8 19 Z"
        fill={
          accentTop
            ? "var(--icon-accent, var(--yellow-500))"
            : "var(--icon-fill, var(--cream-200))"
        }
        className="transition-transform duration-200 group-hover:-translate-y-[3px] motion-reduce:transition-none"
      />
      <path d="M8 19 L32 32 L32 56 L8 43 Z" fill="var(--icon-side, var(--cream-100))" />
      <path d="M56 19 L32 32 L32 56 L56 43 Z" fill="var(--icon-shade, var(--green-500))" />
    </g>
  )
}

export function IsoconMenu(props: IsoconProps) {
  return (
    <IsoconFrame {...props}>
      <IsoBase />
      <path
        d="M20 17 L44 17 M24 22 L40 22"
        stroke="var(--icon-edge, var(--ink))"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </IsoconFrame>
  )
}

export function IsoconCart(props: IsoconProps) {
  return (
    <IsoconFrame {...props}>
      <IsoBase accentTop />
      <circle cx="32" cy="19" r="5" fill="var(--cream-100)" stroke="var(--icon-edge, var(--ink))" strokeWidth="1.5" />
    </IsoconFrame>
  )
}

export function IsoconPay(props: IsoconProps) {
  return (
    <IsoconFrame {...props}>
      <IsoBase />
      <rect
        x="23"
        y="14"
        width="18"
        height="10"
        rx="2"
        fill="var(--icon-accent, var(--yellow-500))"
        stroke="var(--icon-edge, var(--ink))"
        strokeWidth="1.5"
      />
    </IsoconFrame>
  )
}

export function IsoconTrack(props: IsoconProps) {
  return (
    <IsoconFrame {...props}>
      <IsoBase />
      <path
        d="M32 11 C28 11 25 14 25 18 C25 23 32 28 32 28 C32 28 39 23 39 18 C39 14 36 11 32 11 Z"
        fill="var(--icon-accent, var(--yellow-500))"
        stroke="var(--icon-edge, var(--ink))"
        strokeWidth="1.5"
      />
    </IsoconFrame>
  )
}

export function IsoconDish(props: IsoconProps) {
  return (
    <IsoconFrame {...props}>
      <IsoBase />
      <ellipse
        cx="32"
        cy="19"
        rx="11"
        ry="6"
        fill="var(--icon-accent, var(--yellow-500))"
        stroke="var(--icon-edge, var(--ink))"
        strokeWidth="1.5"
      />
    </IsoconFrame>
  )
}

export function CategoryIsocon({
  iconKey,
  size = 55,
  className,
}: {
  iconKey: string
  size?: IsoconSize
  className?: string
}) {
  switch (iconKey) {
    case "rice-bowl":
    case "bowl":
    case "pot":
      return <IsoconDish size={size} className={className} />
    case "grill":
    case "snack":
      return <IsoconCart size={size} className={className} />
    case "drink":
    case "cake":
    case "salad":
      return <IsoconPay size={size} className={className} />
    default:
      return <IsoconMenu size={size} className={className} />
  }
}
