import { useState, useEffect } from "react"
import { Search } from "lucide-react"
import { Input } from "@/components/ui/input"

interface DataTableSearchProps {
  placeholder?: string
  onSearchChange?: (query: string) => void
}

export function DataTableSearch({
  placeholder = "Search...",
  onSearchChange,
}: DataTableSearchProps) {
  const [search, setSearch] = useState("")

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      onSearchChange?.(search)
    }, 300)

    return () => clearTimeout(timeoutId)
  }, [search, onSearchChange])

  return (
    <div className="relative">
      <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
      <Input
        placeholder={placeholder}
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className="pl-8"
      />
    </div>
  )
}
