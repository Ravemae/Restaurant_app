"use client"

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  return (
    <html lang="en-NG">
      <body style={{ background: "#fffdeb", color: "#0e1b0e", fontFamily: "sans-serif" }}>
        <main
          style={{
            minHeight: "100svh",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: "16px",
            padding: "24px",
            textAlign: "center",
          }}
        >
          <h1 style={{ fontSize: "28px", fontWeight: 800 }}>
            Something unexpected happened
          </h1>
          <p style={{ maxWidth: "420px", opacity: 0.75 }}>
            Please reload the page to try again.
          </p>
          <button
            type="button"
            onClick={() => reset()}
            style={{
              minHeight: "44px",
              padding: "0 24px",
              borderRadius: "999px",
              background: "#f5c800",
              color: "#0e1b0e",
              fontWeight: 700,
              border: "none",
              cursor: "pointer",
            }}
          >
            Try again
          </button>
        </main>
      </body>
    </html>
  )
}
