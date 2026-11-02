import { useCallback, useEffect, useState } from 'react'
import { listClubs, filterClubs, type Club } from './clubs'

/** Loads all clubs the caller may see. Small prototype list, so search/filter happen in the browser. */
export function useClubs() {
  const [clubs, setClubs] = useState<Club[] | null>(null)
  const [error, setError] = useState('')
  const load = useCallback(() => {
    setError('')
    listClubs().then(setClubs).catch(() => setError('Could not load clubs. Check your connection and try again.'))
  }, [])
  useEffect(load, [load])
  return { clubs, error, reload: load }
}

export { filterClubs }

