import type { CoupleSpace, SpaceMember } from '../features/spaces/types.ts'

export const mockSpaces: readonly CoupleSpace[] = [
  { id: 'space-1', timeZone: 'Asia/Seoul' },
  { id: 'space-2', timeZone: 'Asia/Seoul' },
  { id: 'space-3', timeZone: 'Asia/Seoul' },
]

// C는 어느 공간에도 연결되지 않은 가상 사용자다.
export const mockSpaceMembers: readonly SpaceMember[] = [
  { spaceId: 'space-1', userId: 'user-a', isActive: true },
  { spaceId: 'space-1', userId: 'user-b', isActive: true },
  { spaceId: 'space-2', userId: 'user-d', isActive: true },
  { spaceId: 'space-2', userId: 'user-e', isActive: true },
  { spaceId: 'space-3', userId: 'user-f', isActive: true },
  { spaceId: 'space-3', userId: 'user-g', isActive: true },
]
