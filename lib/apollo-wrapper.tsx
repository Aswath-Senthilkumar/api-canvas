"use client"

import type React from "react"

import { ApolloClient, InMemoryCache, ApolloProvider, HttpLink } from "@apollo/client"
import { useMemo } from "react"

export function ApolloWrapper({ children }: { children: React.ReactNode }) {
  const client = useMemo(() => {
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

  return <ApolloProvider client={client}>{children}</ApolloProvider>
}
