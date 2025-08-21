"use client"

export default function Error({ error, reset }: { error: Error; reset: () => void }) {
  console.error("[/feed error boundary]", error)
  return (
    <div className="p-6">
      <h2 className="text-lg font-medium">Algo deu errado no Feed.</h2>
      <p className="text-sm opacity-70">{String(error.message)}</p>
      <button onClick={() => reset()} className="mt-3 rounded px-3 py-1 bg-black text-white">
        Tentar novamente
      </button>
    </div>
  )
}
