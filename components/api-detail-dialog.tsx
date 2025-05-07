"use client"

import { useState } from "react"
import { ExternalLink, Copy, Check, Heart } from "lucide-react"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Separator } from "@/components/ui/separator"
import { useFirebase } from "@/lib/firebase/firebase-provider"
import { AuthDialog } from "@/components/auth/auth-dialog"

type ApiDetailDialogProps = {
  api: any
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function ApiDetailDialog({ api, open, onOpenChange }: ApiDetailDialogProps) {
  const { user, addFavorite, removeFavorite, favorites } = useFirebase()
  const [copied, setCopied] = useState(false)
  const [activeTab, setActiveTab] = useState("overview")
  const [authDialogOpen, setAuthDialogOpen] = useState(false)

  const isFavorite = favorites.some((fav) => fav.name === api.name)

  if (!api) return null

  const handleCopy = () => {
    navigator.clipboard.writeText(api.link)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const handleFavoriteClick = async () => {
    if (!user) {
      setAuthDialogOpen(true)
      return
    }

    try {
      if (isFavorite) {
        await removeFavorite(api.name)
      } else {
        await addFavorite({
          name: api.name,
          description: api.description,
          category: api.category,
          link: api.link,
        })
      }
    } catch (error) {
      console.error("Error toggling favorite:", error)
    }
  }

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="sm:max-w-[600px] max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <div className="flex items-start justify-between">
              <DialogTitle className="text-xl">{api.name}</DialogTitle>
              <Button
                variant={isFavorite ? "default" : "outline"}
                size="icon"
                onClick={handleFavoriteClick}
                className={isFavorite ? "text-primary-foreground" : ""}
              >
                <Heart className={`h-5 w-5 ${isFavorite ? "fill-current" : ""}`} />
                <span className="sr-only">{isFavorite ? "Remove from favorites" : "Add to favorites"}</span>
              </Button>
            </div>
            <DialogDescription className="text-base">{api.description}</DialogDescription>
          </DialogHeader>

          <div className="flex flex-wrap gap-2 my-2">
            <Badge variant="outline">{api.category}</Badge>
            {api.auth && <Badge variant="secondary">Auth: {api.auth}</Badge>}
            <Badge variant={api.https ? "default" : "destructive"}>HTTPS: {api.https ? "Yes" : "No"}</Badge>
            <Badge variant={api.cors === "yes" ? "default" : api.cors === "no" ? "destructive" : "outline"}>
              CORS: {api.cors}
            </Badge>
          </div>

          <Tabs value={activeTab} onValueChange={setActiveTab} className="mt-4">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="overview">Overview</TabsTrigger>
              <TabsTrigger value="examples">Examples</TabsTrigger>
              <TabsTrigger value="usage">Usage</TabsTrigger>
            </TabsList>

            <TabsContent value="overview" className="py-4">
              <div className="space-y-4">
                <div>
                  <h3 className="text-sm font-medium mb-1">API URL</h3>
                  <div className="flex items-center gap-2">
                    <code className="bg-muted px-2 py-1 rounded text-sm flex-1 overflow-x-auto">{api.link}</code>
                    <Button variant="outline" size="icon" onClick={handleCopy}>
                      {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                    </Button>
                  </div>
                </div>

                <div>
                  <h3 className="text-sm font-medium mb-1">Features</h3>
                  <ul className="list-disc list-inside space-y-1 text-sm">
                    <li>Authentication: {api.auth || "None required"}</li>
                    <li>HTTPS Support: {api.https ? "Yes" : "No"}</li>
                    <li>CORS Support: {api.cors}</li>
                  </ul>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="examples" className="py-4">
              <div className="space-y-4">
                <p className="text-sm text-muted-foreground">Example requests for the {api.name} API:</p>

                <div className="rounded-md bg-muted p-4">
                  <h3 className="text-sm font-medium mb-2">Basic Request</h3>
                  <pre className="text-xs overflow-x-auto p-2 bg-background rounded border">
                    {`fetch("${api.link}")
  .then(response => response.json())
  .then(data => console.log(data))
  .catch(error => console.error("Error:", error));`}
                  </pre>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="usage" className="py-4">
              <div className="space-y-4">
                <p className="text-sm text-muted-foreground">Common use cases for the {api.name} API:</p>

                <ul className="list-disc list-inside space-y-2 text-sm">
                  <li>Integrating {api.category.toLowerCase()} data into your application</li>
                  <li>Building dashboards with real-time {api.category.toLowerCase()} information</li>
                  <li>Creating interactive {api.category.toLowerCase()} experiences for users</li>
                </ul>
              </div>
            </TabsContent>
          </Tabs>

          <Separator className="my-2" />

          <div className="flex justify-between items-center">
            <Button variant="outline" onClick={() => onOpenChange(false)}>
              Close
            </Button>
            <Button asChild>
              <a href={api.link} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2">
                Visit Documentation <ExternalLink className="h-4 w-4" />
              </a>
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      <AuthDialog open={authDialogOpen} onOpenChange={setAuthDialogOpen} />
    </>
  )
}
