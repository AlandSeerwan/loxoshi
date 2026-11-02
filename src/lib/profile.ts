import { useCallback, useEffect, useState } from 'react'
import { supabase } from './supabase'

export interface Department { id: number; name: string }
export interface MyProfile {
  id: string
  display_name: string
  department_id: number | null
  year_of_study: number | null
}

export async function fetchProfile(id: string): Promise<MyProfile | null> {
  const { data, error } = await supabase
    .from('profiles')
    .select('id, display_name, department_id, year_of_study')
    .eq('id', id)
    .maybeSingle()
  if (error) throw error
  return data
}

export async function fetchDepartments(): Promise<Department[]> {
  const { data, error } = await supabase.from('departments').select('id, name').order('name')
  if (error) throw error
  return data
}

export function useMyProfile(id: string) {
  const [profile, setProfile] = useState<MyProfile | null>(null)
  const [departments, setDepartments] = useState<Department[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const load = useCallback(() => {
    setLoading(true)
    setError('')
    Promise.all([fetchProfile(id), fetchDepartments()])
      .then(([p, d]) => { setProfile(p); setDepartments(d) })
      .catch(() => setError('Could not load your profile. Check your connection and try again.'))
      .finally(() => setLoading(false))
  }, [id])

  useEffect(load, [load])
  return { profile, departments, loading, error, reload: load }
}
