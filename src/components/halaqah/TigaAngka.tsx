export function TigaAngka({
  angka,
  catatan,
}: {
  angka: { nilai: string; label: string }[]
  catatan?: string
}) {
  return (
    <section className="flex flex-col gap-2">
      <dl className="squircle grid grid-cols-3 overflow-hidden bg-kartu">
        {angka.map((a) => (
          <div
            key={a.label}
            className="flex flex-col-reverse justify-end border-l border-garis px-4 py-3 first:border-l-0"
          >
            <dt className="fn text-sek">{a.label}</dt>
            <dd className="t3 tabular-nums">{a.nilai}</dd>
          </div>
        ))}
      </dl>
      {catatan ? <p className="fn px-4 text-sek">{catatan}</p> : null}
    </section>
  )
}
