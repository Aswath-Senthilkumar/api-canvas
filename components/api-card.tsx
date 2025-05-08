"use client";

import { useState } from "react";
import { ExternalLink, Info, Heart } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ApiDetailDialog } from "@/components/api-detail-dialog";
import { useFirebase } from "@/lib/firebase/firebase-provider";
import { AuthDialog } from "@/components/auth/auth-dialog";

export function ApiCard({ api }: { api: any }) {
  const { user, addFavorite, removeFavorite, favorites } = useFirebase();
  const [showDetails, setShowDetails] = useState(false);
  const [authDialogOpen, setAuthDialogOpen] = useState(false);

  const isFavorite = favorites.some((fav) => fav.name === api.name);

  const handleFavoriteClick = async () => {
    if (!user) {
      setAuthDialogOpen(true);
      return;
    }

    try {
      if (isFavorite) {
        await removeFavorite(api.name);
      } else {
        await addFavorite({
          name: api.name,
          description: api.description,
          category: api.category,
          link: api.link,
        });
      }
    } catch (error) {
      console.error("Error toggling favorite:", error);
    }
  };

  return (
    <>
      <Card className="overflow-hidden h-[320px] flex flex-col transition-all duration-200 hover:shadow-md">
        <div className="flex flex-col h-full">
          <CardHeader className="pb-2 space-y-1">
            <CardTitle className="text-lg group flex items-center gap-2">
              <span className="truncate">{api.name}</span>
              <Button
                variant="ghost"
                size="icon"
                className="h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0"
                onClick={() => setShowDetails(true)}
              >
                <Info className="h-4 w-4" />
                <span className="sr-only">View details</span>
              </Button>
            </CardTitle>
            <div>
              <Badge variant="outline">{api.category}</Badge>
            </div>
          </CardHeader>
          <CardContent className="pb-2 flex-grow">
            <CardDescription className="line-clamp-3 h-[60px]">
              {api.description}
            </CardDescription>
          </CardContent>
          <CardFooter className="flex flex-col items-start gap-3 pt-3 border-t mt-auto">
            <div className="grid grid-cols-2 gap-2 min-h-[60px] w-full items-start">
              <Badge
                variant={api.https ? "default" : "destructive"}
                className="inline-flex justify-center text-[10px]"
              >
                HTTPS: {api.https ? "Yes" : "No"}
              </Badge>
              <Badge
                variant={
                  api.cors === "Yes"
                    ? "default"
                    : api.cors === "No"
                    ? "destructive"
                    : "secondary"
                }
                className="inline-flex justify-center text-[10px]"
              >
                CORS: {api.cors === "Unknown" ? "-" : api.cors}
              </Badge>
              {api.auth && (
                <Badge
                  variant="secondary"
                  className="inline-flex justify-center text-[10px]"
                >
                  Auth:{" "}
                  {api.auth === "`apiKey`"
                    ? "Api Key"
                    : api.auth === "`OAuth`"
                    ? "OAuth"
                    : api.auth}
                </Badge>
              )}
            </div>
            <div className="flex gap-2 w-full">
              <Button
                variant="outline"
                size="sm"
                className="flex-1"
                onClick={() => setShowDetails(true)}
              >
                Details
              </Button>
              {/* <Button
                variant={isFavorite ? "default" : "outline"}
                size="icon"
                onClick={handleFavoriteClick}
                className={isFavorite ? "text-primary-foreground" : ""}
              >
                <Heart
                  className={`h-4 w-4 ${isFavorite ? "fill-current" : ""}`}
                />
                <span className="sr-only">
                  {isFavorite ? "Remove from favorites" : "Add to favorites"}
                </span>
              </Button> */}
              <Button variant="default" size="sm" className="flex-1" asChild>
                <a
                  href={api.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center"
                >
                  Visit <ExternalLink className="ml-1 h-3.5 w-3.5" />
                </a>
              </Button>
            </div>
          </CardFooter>
        </div>
      </Card>

      <ApiDetailDialog
        api={api}
        open={showDetails}
        onOpenChange={setShowDetails}
      />
      <AuthDialog open={authDialogOpen} onOpenChange={setAuthDialogOpen} />
    </>
  );
}
