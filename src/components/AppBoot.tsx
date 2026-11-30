import { motion } from 'framer-motion'
import { CwaLogo } from '@/components/CwaLogo'

interface AppBootProps {
  progress?: number
}

export function AppBoot({ progress = 70 }: AppBootProps) {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center px-6">
      <motion.div
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25 }}
        className="flex w-full max-w-xs flex-col items-center"
      >
        <CwaLogo size={56} />
        <div className="mt-10 h-1.5 w-32 overflow-hidden rounded-full bg-muted">
          <motion.div
            className="h-full rounded-full bg-primary"
            initial={{ width: '12%' }}
            animate={{ width: `${Math.min(100, Math.max(12, progress))}%` }}
            transition={{ duration: 0.35, ease: 'easeOut' }}
          />
        </div>
      </motion.div>
    </div>
  )
}
