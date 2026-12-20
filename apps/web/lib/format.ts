const ngnFormatter = new Intl.NumberFormat("en-NG", {
  style: "currency",
  currency: "NGN",
})

export function formatNairaFromKobo(kobo: number): string {
  return ngnFormatter.format(kobo / 100)
}
