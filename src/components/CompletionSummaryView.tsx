import type { CompletionStatus } from '../features/events/types.ts'

const messages = {
  none: { symbol: '○', text: '두 사람의 확인을 기다리고 있어요.' },
  partial: { symbol: '◐', text: '한 사람의 확인이 남아 있어요.' },
  complete: { symbol: '✓', text: '우리, 함께 마쳤어요!' },
}

export default function CompletionSummaryView({ status }: { status: CompletionStatus }) {
  const { symbol, text } = messages[status]
  return (
    <p className="completion-summary" data-status={status}>
      <span aria-hidden="true">{symbol}</span> {text}
    </p>
  )
}
