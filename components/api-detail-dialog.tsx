"use client";

import React from "react";
import { useState, useRef, useEffect } from "react";
import { ExternalLink, Copy, Check, Heart, X } from "lucide-react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogClose,
  DialogOverlay,
  DialogPortal,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import { useFirebase } from "@/lib/firebase/firebase-provider";
import { AuthDialog } from "@/components/auth/auth-dialog";
import { cn } from "@/lib/utils";

type ApiDetailDialogProps = {
  api: any;
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

// Custom DialogContent without the built-in close button
const CustomDialogContent = React.forwardRef<
  React.ElementRef<typeof DialogPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof DialogPrimitive.Content>
>(({ className, children, ...props }, ref) => (
  <DialogPortal>
    <DialogOverlay />
    <DialogPrimitive.Content
      ref={ref}
      className={cn(
        "fixed left-[50%] top-[50%] z-50 grid w-[92vw] max-w-lg translate-x-[-50%] translate-y-[-50%] gap-2 sm:gap-4 border bg-background p-3 sm:p-6 shadow-lg duration-200 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[state=closed]:slide-out-to-left-1/2 data-[state=closed]:slide-out-to-top-[48%] data-[state=open]:slide-in-from-left-1/2 data-[state=open]:slide-in-from-top-[48%] rounded-lg",
        className
      )}
      {...props}
    >
      {children}
    </DialogPrimitive.Content>
  </DialogPortal>
));
CustomDialogContent.displayName = "CustomDialogContent";

export function ApiDetailDialog({
  api,
  open,
  onOpenChange,
}: ApiDetailDialogProps) {
  const { user, addFavorite, removeFavorite, favorites } = useFirebase();
  const [copied, setCopied] = useState(false);
  const [activeTab, setActiveTab] = useState("overview");
  const [authDialogOpen, setAuthDialogOpen] = useState(false);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  const isFavorite = favorites.some((fav) => fav.name === api.name);

  // Reset focus when dialog opens
  useEffect(() => {
    if (open) {
      // Delay needed to ensure DOM is updated
      const timer = setTimeout(() => {
        if (closeButtonRef.current) {
          closeButtonRef.current.blur();
        }
      }, 0);
      return () => clearTimeout(timer);
    }
  }, [open]);

  if (!api) return null;

  const handleCopy = () => {
    navigator.clipboard.writeText(api.link);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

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
      <Dialog open={open} onOpenChange={onOpenChange}>
        <CustomDialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
          <div className="flex justify-between items-center mb-2 sm:mb-4">
            <DialogTitle className="text-lg sm:text-xl pr-4 line-clamp-1">
              {api.name}
            </DialogTitle>
            <button
              ref={closeButtonRef}
              type="button"
              onClick={() => onOpenChange(false)}
              className="rounded-sm opacity-70 inline-flex items-center justify-center hover:opacity-100 disabled:pointer-events-none outline-none"
            >
              <X className="h-4 w-4" />
              <span className="sr-only">Close</span>
            </button>
          </div>

          <DialogDescription className="text-sm sm:text-base mb-2 sm:mb-4">
            {api.description}
          </DialogDescription>

          <div className="flex flex-wrap gap-1 sm:gap-2 my-2">
            <Badge variant="outline" className="text-[10px] sm:text-xs">
              {api.category}
            </Badge>
            {api.auth && (
              <Badge variant="secondary" className="text-[10px] sm:text-xs">
                Auth:{" "}
                {api.auth === "`apiKey`"
                  ? "Api Key"
                  : api.auth === "`OAuth`"
                  ? "OAuth"
                  : api.auth}
              </Badge>
            )}
            <Badge
              variant={api.https ? "default" : "destructive"}
              className="text-[10px] sm:text-xs"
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
              className="text-[10px] sm:text-xs"
            >
              CORS: {api.cors === "Unknown" ? "-" : api.cors}
            </Badge>
          </div>

          <Tabs
            value={activeTab}
            onValueChange={setActiveTab}
            className="mt-2 sm:mt-4"
          >
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger
                value="overview"
                className="text-xs sm:text-sm px-1 sm:px-2"
              >
                Overview
              </TabsTrigger>
              <TabsTrigger
                value="examples"
                className="text-xs sm:text-sm px-1 sm:px-2"
              >
                Examples
              </TabsTrigger>
              <TabsTrigger
                value="usage"
                className="text-xs sm:text-sm px-1 sm:px-2"
              >
                Usage
              </TabsTrigger>
            </TabsList>

            <div className="h-[160px] sm:h-[220px] overflow-y-auto">
              <TabsContent value="overview" className="py-2 sm:py-4 h-full">
                <div className="space-y-3 sm:space-y-4">
                  <div>
                    <h3 className="text-xs sm:text-sm font-medium mb-1">
                      API URL
                    </h3>
                    <div className="flex items-center gap-2">
                      <code className="bg-muted px-1 sm:px-2 py-1 rounded text-xs sm:text-sm flex-1 break-all overflow-x-auto">
                        {api.link}
                      </code>
                      <Button
                        variant="outline"
                        size="icon"
                        onClick={handleCopy}
                        className="h-6 w-6 sm:h-8 sm:w-8"
                      >
                        {copied ? (
                          <Check className="h-3 sm:h-4 w-3 sm:w-4" />
                        ) : (
                          <Copy className="h-3 sm:h-4 w-3 sm:w-4" />
                        )}
                      </Button>
                    </div>
                  </div>

                  <div>
                    <h3 className="text-xs sm:text-sm font-medium mb-1">
                      Features
                    </h3>
                    <ul className="list-disc list-inside space-y-1 text-xs sm:text-sm">
                      <li>Authentication: {api.auth || "None required"}</li>
                      <li>HTTPS Support: {api.https ? "Yes" : "No"}</li>
                      <li>CORS Support: {api.cors}</li>
                    </ul>
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="examples" className="py-2 sm:py-4 h-full">
                <div className="space-y-3 sm:space-y-4">
                  <p className="text-xs sm:text-sm text-muted-foreground">
                    Example requests for the {api.name} API:
                  </p>

                  <div className="rounded-md bg-muted p-2 sm:p-4">
                    <h3 className="text-xs sm:text-sm font-medium mb-1 sm:mb-2">
                      Basic Request
                    </h3>
                    <pre className="text-[10px] sm:text-xs overflow-x-auto p-1 sm:p-2 bg-background rounded border whitespace-pre-wrap sm:whitespace-pre break-all sm:break-normal">
                      {`fetch("${api.link}")
.then(res => res.json())
.then(data => console.log(data))
.catch(err => console.error(err));`}
                    </pre>
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="usage" className="py-2 sm:py-4 h-full">
                <div className="space-y-3 sm:space-y-4">
                  <p className="text-xs sm:text-sm text-muted-foreground">
                    Common use cases for the {api.name} API:
                  </p>

                  <ul className="list-disc list-inside space-y-1 text-xs sm:text-sm">
                    <li>
                      Integrating {api.category.toLowerCase()} data into your
                      application
                    </li>
                    <li>
                      Building dashboards with real-time{" "}
                      {api.category.toLowerCase()} information
                    </li>
                    <li>
                      Creating interactive {api.category.toLowerCase()}{" "}
                      experiences for users
                    </li>
                  </ul>
                </div>
              </TabsContent>
            </div>
          </Tabs>

          <Separator className="my-2" />

          <div className="flex flex-col sm:flex-row justify-between items-center gap-2 sm:gap-3">
            <div className="flex space-x-2 w-full sm:w-auto justify-end">
              <Button
                asChild
                className="flex-1 sm:flex-initial h-8 sm:h-9 text-xs sm:text-sm px-2 sm:px-4"
              >
                <a
                  href={api.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1 sm:gap-2"
                >
                  <span className="sm:inline">Visit Documentation</span>{" "}
                  <ExternalLink className="h-3 w-3 sm:h-4 sm:w-4" />
                </a>
              </Button>
              <Button
                variant={isFavorite ? "default" : "outline"}
                size="icon"
                onClick={handleFavoriteClick}
                className={`h-8 w-8 sm:h-9 sm:w-9 ${
                  isFavorite ? "text-primary-foreground" : ""
                }`}
              >
                <Heart
                  className={`h-4 w-4 sm:h-5 sm:w-5 ${
                    isFavorite ? "fill-current" : ""
                  }`}
                />
                <span className="sr-only">
                  {isFavorite ? "Remove from favorites" : "Add to favorites"}
                </span>
              </Button>
            </div>
            <Button
              variant="outline"
              onClick={() => onOpenChange(false)}
              size="sm"
              className="text-xs sm:text-sm"
            >
              Close
            </Button>
          </div>
        </CustomDialogContent>
      </Dialog>

      <AuthDialog open={authDialogOpen} onOpenChange={setAuthDialogOpen} />
    </>
  );
}
