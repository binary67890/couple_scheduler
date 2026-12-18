import type { CompletionSummary } from '../features/events/types.ts'
import type { UserId } from '../features/spaces/types.ts'
import CompletionSummaryView from './CompletionSummaryView'
import ConfirmationBadge from './ConfirmationBadge'

interface EventConfirmationsProps {
  completion: CompletionSummary
  memberNames: ReadonlyMap<UserId, string>
}

const internalName = /^(?:user-\S+|[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12})$/i

export default function EventConfirmations({ completion, memberNames }: EventConfirmationsProps) {
  const members = completion.members.map(({ userId, confirmed }) => ({
    userId, confirmed, name: memberNames.get(userId)?.trim() ?? '',
  }))
  const canDisplay = members.length === 2 && members[0].userId !== members[1].userId &&
    members.every(({ userId, name }) =>
      userId.trim() && name && !memberNames.has(name) && !internalName.test(name),
    )

  if (members.length === 1 && members[0].name === '나') {
    return (
      <>
        <ConfirmationBadge name="나" confirmed={members[0].confirmed} />
        <p>상대방이 연결되면 함께 확인할 수 있어요.</p>
      </>
    )
  }
  if (!canDisplay) return <p>확인 정보를 표시할 수 없어요.</p>

  return (
    <>
      <div className="event-confirmations">
        {members.map(({ userId, name, confirmed }) => (
          <ConfirmationBadge key={userId} name={name} confirmed={confirmed} />
        ))}
      </div>
      <CompletionSummaryView status={completion.status} />
    </>
  )
}
