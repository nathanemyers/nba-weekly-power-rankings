import { ArrowLeft } from 'lucide-react'
import { Link } from 'react-router'
import { Button } from 'components/ui/button'

export default function BackToChartButton(props: { season?: string }) {
  return (
    <Button asChild variant="outline" className="cursor-pointer">
      <Link to={'/' + (props.season ?? '')}>
        <ArrowLeft aria-hidden data-icon="inline-start" />
        Back to chart
      </Link>
    </Button>
  )
}
