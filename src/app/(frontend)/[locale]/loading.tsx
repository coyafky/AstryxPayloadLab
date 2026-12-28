import { Skeleton } from '@astryxdesign/core/Skeleton'
export default function Loading() {
  return (
    <section
      role="status"
      aria-busy="true"
      data-testid="page-skeleton"
      className="mx-auto grid w-full max-w-6xl gap-6 px-5 py-12"
    >
      <section className="h-5 w-1/4">
        <Skeleton />
      </section>
      <section className="h-11 w-2/3">
        <Skeleton index={1} />
      </section>
      <section className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <article key={i} className="grid gap-3">
            <figure className="aspect-4/3">
              <Skeleton index={i + 2} />
            </figure>
            <section className="h-6 w-3/4">
              <Skeleton index={i + 3} />
            </section>
            <section className="h-4 w-1/2">
              <Skeleton index={i + 4} />
            </section>
          </article>
        ))}
      </section>
    </section>
  )
}
