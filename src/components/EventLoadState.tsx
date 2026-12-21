import ErrorState from './ErrorState'
import Loading from './Loading'

interface EventLoadStateProps {
  status: 'loading' | 'error'
  onRetry: () => void
}

export default function EventLoadState({ status, onRetry }: EventLoadStateProps) {
  if (status === 'loading') return <Loading message="일정을 불러오고 있어요." />
  return (
    <ErrorState message="일정을 불러올 수 없어요. 네트워크와 공간 연결을 확인해 주세요." onRetry={onRetry} />
  )
}
