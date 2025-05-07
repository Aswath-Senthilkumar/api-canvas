"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import { useFirebase } from "@/lib/firebase/firebase-provider"
import { ApiCard } from "@/components/api-card"
import { Button } from "@/components/ui/button"
import { ArrowLeft } from "lucide-react"

export default function FavoritesPage() {
  const { user, favorites, loadingFavorites } = useFirebase()
  const router = useRouter()

  // Redirect if not logged in
  useEffect(() => {
    if (!user && !loadingFavorites) {
      router.push("/")
    }
  }, [user, loadingFavorites, router])

  if (!user) {
    return null
  }

  return (
    <main className="container mx-auto px-4 py-8">
      <div className="flex flex-col items-center mb-12">
        <div className="w-full max-w-3xl mb-8">
          <Button variant="ghost" onClick={() => router.back()} className="mb-4">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back
          </Button>

          <h1 className="text-3xl font-bold mb-2">Your Favorite APIs</h1>
          <p className="text-muted-foreground mb-8">
            {favorites.length > 0
              ? "Here are the APIs you've saved for quick access."
              : "You haven't saved any APIs yet."}
          </p>

          {loadingFavorites ? (
            <div className="text-center py-12">
              <p className="text-muted-foreground">Loading your favorites...</p>
            </div>
          ) : favorites.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {favorites.map((api, index) => (
                <ApiCard key={index} api={api} />
              ))}
            </div>
          ) : (
            <div className="text-center py-12 border rounded-lg">
              <p className="text-muted-foreground mb-4">You haven't saved any APIs to your favorites yet.</p>
              <Button onClick={() => router.push("/")}>Explore APIs</Button>
            </div>
          )}
        </div>
      </div>
    </main>
  )
}
