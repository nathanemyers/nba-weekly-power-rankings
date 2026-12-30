const formatDate = (isoDate: string) =>
  new Date(`${isoDate}T00:00:00Z`).toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  })

interface LastUpdatedProps {
  date?: string
}

export default function LastUpdated(props: LastUpdatedProps) {
  if (!props.date) return null
  return (
    <p className="mt-1 text-sm text-muted-foreground">
      Last updated: <time dateTime={props.date}>{formatDate(props.date)}</time>
    </p>
  )
}
