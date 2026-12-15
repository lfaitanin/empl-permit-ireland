import { useSyncExternalStore } from 'react'
import { getProfileSnapshot, getServerProfileSnapshot, subscribeProfile } from './storage'

export function useProfile() {
  return useSyncExternalStore(subscribeProfile, getProfileSnapshot, getServerProfileSnapshot)
}
