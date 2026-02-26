import { motion } from 'framer-motion'

interface LoadingProps {
  className?: string
}

export function Loading({ className = 'h-64' }: LoadingProps) {
  return (
    <div className={`flex items-center justify-center ${className}`}>
      <motion.div
        className="h-12 w-12 rounded-full border-2 border-primary border-t-transparent"
        animate={{ rotate: 360 }}
        transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
      />
    </div>
  )
}
