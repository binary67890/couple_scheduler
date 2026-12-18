interface EventLoadStateProps {
  loading: boolean
  onRetry: () => void
}

export default function EventLoadState({ loading, onRetry }: EventLoadStateProps) {
  if (loading) return <p role="status">일정을 불러오고 있어요.</p>
  return (
    <div role="alert">
      <p>일정을 불러올 수 없어요. 네트워크와 공간 연결을 확인해 주세요.</p>
      <button className="button-primary" onClick={onRetry}>다시 시도</button>
    </div>
  )
}
