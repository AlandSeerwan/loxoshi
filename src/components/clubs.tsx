import { useState } from "react";
import { Link } from "react-router-dom";
import { errorMessage, joinClub, leaveClub, type Club } from "../lib/clubs";
import { btnCls } from "./ui";

export function JoinLeaveButton({
  club,
  onChanged,
}: {
  club: Club;
  onChanged: () => void;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  if (club.archived_at)
    return (
      <p className="text-sm text-slate-600">
        This club is archived, so joining is closed.
      </p>
    );
  if (club.is_leader) {
    return (
      <p className="text-sm text-slate-600">
        You lead this club. An administrator must remove your leadership before
        you can leave.
      </p>
    );
  }

  async function toggle() {
    setBusy(true);
    setError("");
    try {
      await (club.is_member ? leaveClub(club.id) : joinClub(club.id));
      onChanged();
    } catch (e) {
      setError(errorMessage(e, "Something went wrong. Please try again."));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <button
        onClick={toggle}
        disabled={busy}
        className={
          club.is_member
            ? "rounded-md border border-slate-400 bg-white px-4 py-2 font-medium hover:bg-slate-100 disabled:opacity-60"
            : btnCls
        }
      >
        {busy ? "Please wait…" : club.is_member ? "Leave club" : "Join club"}
      </button>
      {error && (
        <p role="alert" className="mt-2 text-sm text-red-700">
          Error: {error}
        </p>
      )}
    </div>
  );
}

export function StatusBadge({ club }: { club: Club }) {
  if (club.archived_at)
    return (
      <span className="rounded-full bg-slate-200 px-2 py-0.5 text-xs font-medium">
        Archived
      </span>
    );
  if (club.is_leader)
    return (
      <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-900">
        ★ Leader
      </span>
    );
  if (club.is_member)
    return (
      <span className="rounded-full bg-green-100 px-2 py-0.5 text-xs font-medium text-green-900">
        ✓ Member
      </span>
    );
  return (
    <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700">
      Not joined
    </span>
  );
}

export function ClubCard({
  club,
  onChanged,
}: {
  club: Club;
  onChanged: () => void;
}) {
  return (
    <li className="flex flex-col rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex flex-wrap items-center gap-2">
        <span className="rounded-full bg-blue-100 px-2 py-0.5 text-xs font-medium text-blue-900">
          {club.category}
        </span>
        <StatusBadge club={club} />
      </div>
      <h2 className="mt-2 text-lg font-semibold text-navy-900">
        <Link to={`/clubs/${club.id}`} className="hover:underline">
          {club.name}
        </Link>
      </h2>
      <p className="mt-1 flex-1 text-sm text-slate-700">
        {club.short_description || "No description yet."}
      </p>
      <p className="mt-3 text-sm text-slate-600">
        {club.member_count} {club.member_count === 1 ? "member" : "members"}
      </p>
      <div className="mt-3">
        <JoinLeaveButton club={club} onChanged={onChanged} />
      </div>
    </li>
  );
}
