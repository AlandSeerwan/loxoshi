import { useEffect, useState } from 'react'
import { supabase } from './supabase'

export interface Option { id: number; name: string }
export interface MyProfile {
  id: string
  display_name: string
  department_id: number | null
  year_of_study: number | null
  bio: string | null
  interestIds: number[]
  courseIds: number[]
}

export async function fetchProfile(id: string): Promise<MyProfile | null> {
  const { data, error } = await supabase
    .from('profiles')
    .select('id, display_name, department_id, year_of_study, bio, profile_interests(interest_id), student_courses(course_id)')
    .eq('id', id)
    .maybeSingle()
  if (error) throw error
  if (!data) return null
  return {
    id: data.id,
    display_name: data.display_name,
    department_id: data.department_id,
    year_of_study: data.year_of_study,
    bio: data.bio,
    interestIds: (data.profile_interests as { interest_id: number }[]).map((r) => r.interest_id),
    courseIds: (data.student_courses as { course_id: number }[]).map((r) => r.course_id),
  }
}

export function useMyProfile(id: string) {
  const [profile, setProfile] = useState<MyProfile | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  useEffect(() => {
    fetchProfile(id)
      .then(setProfile)
      .catch(() => setError('Could not load your profile.'))
      .finally(() => setLoading(false))
  }, [id])
  return { profile, loading, error }
}

export async function fetchOptions(table: 'departments' | 'interests' | 'courses'): Promise<Option[]> {
  const { data, error } = await supabase.from(table).select('id, name').order('name')
  if (error) throw error
  return data
}
