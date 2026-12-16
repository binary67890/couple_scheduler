interface ConfirmationBadgeProps {
  name: string
  confirmed: boolean
}

export default function ConfirmationBadge({ name, confirmed }: ConfirmationBadgeProps) {
  return (
    <span className="confirmation-badge" data-confirmed={confirmed}>
      <strong>{name}</strong>{' '}
      <span>
        <span aria-hidden="true">{confirmed ? '✓' : '○'}</span>{' '}
        {confirmed ? '확인 완료' : '확인 대기'}
      </span>
    </span>
  )
}
