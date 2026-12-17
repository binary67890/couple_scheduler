export type UserId = string
export type SpaceId = string

export interface UserProfile {
  id: UserId
  nickname: string | null
  color: string | null
}

export interface CoupleSpace {
  id: SpaceId
  timeZone: 'Asia/Seoul'
}

export interface SpaceMember {
  spaceId: SpaceId
  userId: UserId
  isActive: boolean
}
