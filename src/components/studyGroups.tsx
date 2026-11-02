import { useState } from 'react'
import { Link } from 'react-router-dom'
import { errorMessage } from '../lib/clubs'
import { deriveGroupStatus, joinStudyGroup, leaveStudyGroup, type StudyGroup } from '../lib/studyGroups'
import { formatBaghdad } from '../lib/time'
import { btnCls } from './ui'

export function GroupStatusBadge({ group }: { group: StudyGroup }) {
  const status = deriveGroupStatus(group)

  if (status === 'cancelled') {
    return <span className="rounded-full bg-red-100 px-2 py-0.5 text-xs font-medium text-red-800">Cancelled</span>
  }
  if (status === 'past') {
    return <span className="rounded-full bg-slate-200 px-2 py-0.5 text-xs font-medium text-slate-700">Past</span>
  }
  if (status === 'full') {
    return <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-900">Full</span>
  }
  return <span className="rounded-full bg-green-100 px-2 py-0.5 text-xs font-medium text-green-800">Spaces available</span>
}

export function GroupJoinLeaveButton({
  group,
  onChanged,
}: {
  group: StudyGroup
  onChanged: () => void
}) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const derived = deriveGroupStatus(group)

  if (group.is_organizer) {
    return (
      <span className="text-xs font-medium text-navy-700">
        You are the organizer
      </span>
    )
  }

  if (derived === 'cancelled') {
    return <span className="text-xs text-slate-500">Group cancelled</span>
  }
  if (derived === 'past') {
    return <span className="text-xs text-slate-500">Meeting has passed</span>
  }

  async function handleToggle() {
    setBusy(true)
    setError('')
    try {
      if (group.is_member) {
        await leaveStudyGroup(group.id)
      } else {
        await joinStudyGroup(group.id)
      }
      onChanged()
    } catch (e) {
      setError(errorMessage(e, 'Could not update membership.'))
    } finally {
      setBusy(false)
    }
  }

  return (
    <div>
      {group.is_member ? (
        <button
          onClick={handleToggle}
          disabled={busy}
          className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-60"
        >
          {busy ? 'Leaving…' : 'Leave group'}
        </button>
      ) : derived === 'full' ? (
        <button
          disabled
          className="cursor-not-allowed rounded-md bg-slate-100 px-3 py-1.5 text-sm font-medium text-slate-400"
        >
          Group is full
        </button>
      ) : (
        <button onClick={handleToggle} disabled={busy} className={btnCls}>
          {busy ? 'Joining…' : 'Join group'}
        </button>
      )}
      {error && <p role="alert" className="mt-1 text-xs text-red-600">{error}</p>}
    </div>
  )
}

export function GroupCard({
  group,
  onChanged,
}: {
  group: StudyGroup
  onChanged: () => void
}) {
  const isFull = group.member_count >= group.capacity

  return (
    <li className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:shadow-md">
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="rounded-full bg-blue-100 px-2.5 py-0.5 text-xs font-semibold text-blue-900">
            {group.topic}
          </span>
          <GroupStatusBadge group={group} />
        </div>

        <h3 className="mt-2 text-lg font-bold text-navy-900">
          <Link to={`/study-groups/${group.id}`} className="hover:underline">
            {group.title}
          </Link>
        </h3>

        {group.club_name && (
          <p className="mt-1 text-xs font-medium text-indigo-700">
            Club: <Link to={`/clubs/${group.club_id}`} className="hover:underline">{group.club_name}</Link>
          </p>
        )}

        <dl className="mt-3 space-y-1 text-xs text-slate-600">
          <div className="flex items-center gap-1">
            <dt className="font-semibold text-slate-700">Time:</dt>
            <dd>{formatBaghdad(group.meeting_at)}</dd>
          </div>
          <div className="flex items-center gap-1">
            <dt className="font-semibold text-slate-700">Location:</dt>
            <dd>{group.location}</dd>
          </div>
          <div className="flex items-center gap-1">
            <dt className="font-semibold text-slate-700">Participants:</dt>
            <dd className={isFull ? 'font-semibold text-amber-800' : ''}>
              {group.member_count} / {group.capacity} {isFull && '(Full)'}
            </dd>
          </div>
        </dl>
      </div>

      <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
        <Link to={`/study-groups/${group.id}`} className="text-xs font-medium text-brand-600 hover:underline">
          View details →
        </Link>
        <GroupJoinLeaveButton group={group} onChanged={onChanged} />
      </div>
    </li>
  )
}
