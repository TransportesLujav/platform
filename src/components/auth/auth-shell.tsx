"use client"

import Image from "next/image"
import { motion } from "framer-motion"

interface AuthShellProps {
  children: React.ReactNode
}

export function AuthShell({ children }: AuthShellProps) {
  return (
    <div className="grid min-h-svh bg-background lg:grid-cols-[minmax(320px,52%)_1fr]">
      <aside className="relative hidden overflow-hidden p-4 lg:block lg:p-5">
        <div className="relative h-full min-h-[calc(100svh-2.5rem)] w-full overflow-hidden rounded-[1.75rem]">
          <Image
            src="/fondo.png"
            alt=""
            fill
            priority
            sizes="52vw"
            className="object-cover"
          />
        </div>
      </aside>

      <main className="flex items-center justify-center px-4 py-10 sm:px-8">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.28 }}
          className="w-full max-w-[440px]"
        >
          {children}
        </motion.div>
      </main>
    </div>
  )
}
