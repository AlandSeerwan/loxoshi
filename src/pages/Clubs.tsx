import { useState } from 'react'
import { Loading } from '../components/ProtectedRoute'
import { ClubCard } from '../components/clubs'
import { Notice, btnCls, inputCls } from '../components/ui'
import { filterClubs, useClubs } from '../lib/useClubs'

export default function Clubs() {
  const { clubs, error, reload } = useClubs()
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('')
  const [showArchived, setShowArchived] = useState(false)

  if (error) {
    return (
      <div>
        <Notice kind="error">{error}</Notice>
        <button className={btnCls} onClick={reload}>Try again</button>
      </div>
    )
  }
  if (!clubs) return <Loading label="Loading clubs…" />

  const categories = [...new Set(clubs.map((c) => c.category))].sort()
  const hasArchived = clubs.some((c) => c.archived_at)
  const shown = filterClubs(clubs, search, category, showArchived)

  return (
    <div>
      <h1 className="text-2xl font-bold">Clubs</h1>
      <p className="mt-1 text-sm text-slate-600">Find a club and join it to read its announcements.</p>
      <form role="search" onSubmit={(e) => e.preventDefault()} className="mt-4 grid gap-3 sm:grid-cols-3">
        <div>
          <label htmlFor="search" className="block text-sm font-medium">Search by name</label>
          <input id="search" type="search" value={search} onChange={(e) => setSearch(e.target.value)} className={inputCls} />
        </div>
        <div>
          <label htmlFor="category" className="block text-sm font-medium">Category</label>
          <select id="category" value={category} onChange={(e) => setCategory(e.target.value)} className={inputCls}>
            <option value="">All categories</option>
            {categories.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
        {hasArchived && (
          <label className="flex items-end gap-2 pb-2 text-sm">
            <input type="checkbox" checked={showArchived} onChange={(e) => setShowArchived(e.target.checked)} />
            Show archived clubs
          </label>
        )}
      </form>

      {shown.length === 0 ? (
        <p className="mt-8 rounded-lg border border-dashed border-slate-300 bg-white p-6 text-center text-slate-700">
          {clubs.length === 0
            ? 'No clubs have been created yet. An administrator needs to add them.'
            : 'No clubs match your search. Try clearing the filters.'}
        </p>
      ) : (
        <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3" aria-label="Club list">
          {shown.map((c) => <ClubCard key={c.id} club={c} onChanged={reload} />)}
        </ul>
      )}
    </div>
  )
}

