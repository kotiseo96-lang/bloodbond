/** Shows how many volunteers a camp needs and how many are selected so far. */
export default function PlacesFilled({ required, selected }: { required: number; selected: number }) {
  const left = Math.max(0, required - selected)

  return (
    <div>
      <dl className="flex gap-6">
        <div>
          <dt className="text-sm text-muted-foreground">Required</dt>
          <dd className="text-2xl font-bold">{required}</dd>
        </div>
        <div>
          <dt className="text-sm text-muted-foreground">Selected</dt>
          <dd className="text-2xl font-bold text-primary">{selected}</dd>
        </div>
      </dl>
      <div aria-hidden="true" className="mt-2 h-2 overflow-hidden rounded-full bg-muted">
        <div className="h-full bg-primary" style={{ width: `${Math.min(100, (selected / required) * 100)}%` }} />
      </div>
      <p className="mt-2 text-sm text-muted-foreground">
        {left === 0 ? "All places are filled" : `${left} ${left === 1 ? "place" : "places"} left`}
      </p>
    </div>
  )
}
