import { Search } from 'lucide-react'
import { Input } from '@/components/ui/input'

interface UsersFiltersProps {
  searchQuery: string
  onSearchChange: (value: string) => void
  searchPlaceholder?: string
}

export function UsersFilters({ searchQuery, onSearchChange, searchPlaceholder = 'البحث بالاسم أو البريد...' }: UsersFiltersProps) {
  return (
    <div className="bg-card border border-border rounded-xl p-4">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="md:col-span-2 space-y-2">
          <label className="text-sm text-muted-foreground block text-right">البحث</label>
          <div className="relative">
            <Search className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder={searchPlaceholder}
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              className="pr-10 text-right"
            />
          </div>
        </div>
      </div>
    </div>
  )
}
