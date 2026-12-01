"use client"

import { motion } from "framer-motion"

import { cn } from "@/lib/utils"

export interface AuthStep {
  id: number
  label: string
}

interface AuthStepsProps {
  steps: AuthStep[]
  currentStep: number
}

export function AuthSteps({ steps, currentStep }: AuthStepsProps) {
  return (
    <ol className="mt-8 flex w-full max-w-sm flex-col gap-3">
      {steps.map((step, index) => {
        const isActive = step.id === currentStep

        return (
          <motion.li
            key={step.id}
            initial={{ opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.25, delay: 0.05 * index }}
            className={cn(
              "rounded-full px-5 py-3 text-sm font-medium tracking-tight",
              isActive
                ? "bg-foreground text-background shadow-sm"
                : "bg-foreground/15 text-foreground/80 backdrop-blur-sm"
            )}
          >
            {step.id}. {step.label}
          </motion.li>
        )
      })}
    </ol>
  )
}
