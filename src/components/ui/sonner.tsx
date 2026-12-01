"use client"

import type { ComponentProps } from "react"
import { Toaster as Sonner } from "sonner"
import {
  CircleCheckIcon,
  InfoIcon,
  TriangleAlertIcon,
  OctagonXIcon,
  Loader2Icon,
} from "lucide-react"

const Toaster = ({ ...props }: ComponentProps<typeof Sonner>) => {
  return (
    <Sonner
      theme="light"
      className="toaster group"
      position="top-center"
      closeButton
      expand
      duration={4000}
      icons={{
        success: <CircleCheckIcon className="size-4 text-foreground" />,
        info: <InfoIcon className="size-4 text-foreground" />,
        warning: <TriangleAlertIcon className="size-4 text-foreground" />,
        error: <OctagonXIcon className="size-4 text-foreground" />,
        loading: <Loader2Icon className="size-4 animate-spin text-foreground" />,
      }}
      style={
        {
          "--normal-bg": "oklch(1 0 0)",
          "--normal-text": "oklch(0.14 0 0)",
          "--normal-border": "oklch(0.14 0 0 / 12%)",
          "--success-bg": "oklch(1 0 0)",
          "--success-text": "oklch(0.14 0 0)",
          "--success-border": "oklch(0.14 0 0 / 12%)",
          "--error-bg": "oklch(1 0 0)",
          "--error-text": "oklch(0.14 0 0)",
          "--error-border": "oklch(0.14 0 0 / 12%)",
          "--info-bg": "oklch(1 0 0)",
          "--info-text": "oklch(0.14 0 0)",
          "--info-border": "oklch(0.14 0 0 / 12%)",
          "--warning-bg": "oklch(1 0 0)",
          "--warning-text": "oklch(0.14 0 0)",
          "--warning-border": "oklch(0.14 0 0 / 12%)",
          "--border-radius": "var(--radius)",
        } as React.CSSProperties
      }
      toastOptions={{
        classNames: {
          toast:
            "cn-toast !border-[oklch(0.14_0_0_/_12%)] !bg-[oklch(1_0_0)] !text-[oklch(0.14_0_0)] shadow-lg",
          title: "!text-[oklch(0.14_0_0)]",
          description: "!text-[oklch(0.42_0_0)]",
          actionButton:
            "!bg-[oklch(0.14_0_0)] !text-[oklch(1_0_0)]",
          cancelButton:
            "!bg-[oklch(0.94_0_0)] !text-[oklch(0.14_0_0)]",
          closeButton:
            "!border-[oklch(0.14_0_0_/_12%)] !bg-[oklch(1_0_0)] !text-[oklch(0.14_0_0)]",
          success: "!bg-[oklch(1_0_0)] !text-[oklch(0.14_0_0)]",
          error: "!bg-[oklch(1_0_0)] !text-[oklch(0.14_0_0)]",
          info: "!bg-[oklch(1_0_0)] !text-[oklch(0.14_0_0)]",
          warning: "!bg-[oklch(1_0_0)] !text-[oklch(0.14_0_0)]",
          loading: "!bg-[oklch(1_0_0)] !text-[oklch(0.14_0_0)]",
        },
      }}
      {...props}
    />
  )
}

export { Toaster }
