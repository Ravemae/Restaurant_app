export function JsonLd({ data }: { data: Record<string, unknown> }) {
  const safeJson = JSON.stringify(data).replaceAll("<", "\\u003c")
  return (
    <script
      type="application/ld+json"
      // Safe: serialized JSON with '<' escaped to '\u003c'
      dangerouslySetInnerHTML={{ __html: safeJson }}
    />
  )
}
