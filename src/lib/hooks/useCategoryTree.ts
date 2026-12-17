import { useEffect, useState } from 'react'
import { categories } from '@/lib/api/categories'
import type { Category } from '@/lib/types'

// One request per page load, shared by header, home and the products filter.
let cached: Promise<Category[]> | null = null

function loadTree(): Promise<Category[]> {
  if (!cached) {
    cached = categories.tree()
      .then(r => r.data ?? [])
      .catch(() => { cached = null; return [] })
  }
  return cached
}

export function useCategoryTree(): Category[] {
  const [tree, setTree] = useState<Category[]>([])
  useEffect(() => {
    let alive = true
    loadTree().then(t => { if (alive) setTree(t) })
    return () => { alive = false }
  }, [])
  return tree
}
