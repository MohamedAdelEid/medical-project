import { useAuth } from '@/hooks/useAuth'
import { Button } from '@/components/ui/button'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import type { User } from '@/types'

interface HeaderProps {
  onMobileMenuToggle: () => void
}

export function Header({ onMobileMenuToggle }: HeaderProps) {
  const { user } = useAuth()

  return (
    <header className="h-14 border-b border-border bg-background px-4 flex items-center justify-between">
      <Button variant="ghost" size="icon" className="md:hidden" onClick={onMobileMenuToggle}>
        ☰
      </Button>
      <div className="flex-1" />
      {user && (
        <div className="flex items-center gap-2">
          <span className="text-sm text-muted-foreground hidden sm:inline">{user.name}</span>
          <Avatar className="h-8 w-8">
            <AvatarImage src={user.image} />
            <AvatarFallback>{user.name?.slice(0, 2)?.toUpperCase() ?? 'U'}</AvatarFallback>
          </Avatar>
        </div>
      )}
    </header>
  )
}
