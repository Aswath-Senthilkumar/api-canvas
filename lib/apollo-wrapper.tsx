"use client"

import type React from "react"

import { ApolloClient, InMemoryCache, ApolloProvider, HttpLink } from "@apollo/client"
import { useMemo, useState, useEffect } from "react"

export function ApolloWrapper({ children }: { children: React.ReactNode }) {
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  const client = useMemo(() => {
    if (typeof window === "undefined") return null
    return new ApolloClient({
      link: new HttpLink({
        uri: "/api/graphql",
      }),
      cache: new InMemoryCache(),
      defaultOptions: {
        watchQuery: {
          fetchPolicy: "cache-and-network",
        },
      },
    })
  }, [])

  if (!mounted || !client) {
    return <>{children}</>
  }

  return <ApolloProvider client={client}>{children}</ApolloProvider>
}
