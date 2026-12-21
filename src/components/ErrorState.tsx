interface ErrorStateProps {
  message: string
  retryLabel?: string
  onRetry: () => void
}

export default function ErrorState({ message, onRetry, retryLabel = '다시 시도' }: ErrorStateProps) {
  return (
    <div role="alert">
      <p>{message}</p>
      <button className="button-primary" onClick={onRetry}>{retryLabel}</button>
    </div>
  )
}
