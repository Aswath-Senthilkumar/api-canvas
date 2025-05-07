import { gql } from "@apollo/client"
import * as Apollo from "@apollo/client"
export type Maybe<T> = T | null
export type InputMaybe<T> = Maybe<T>
export type Exact<T extends { [key: string]: unknown }> = { [K in keyof T]: T[K] }
export type MakeOptional<T, K extends keyof T> = Omit<T, K> & { [P in K]?: T[P] }
export type MakeMaybe<T, K extends keyof T> = Omit<T, K> & { [P in K]: Maybe<T[P]> }
export type MakeEmpty<T extends { [key: string]: unknown }, K extends keyof T> = { [_ in K]?: never }
export type Incremental<T> = T | { [P in keyof T]?: P extends " $fragmentName" | "__typename" ? T[P] : never }

// Generated types for your GraphQL schema

export type Scalars = {
  ID: { input: string; output: string }
  String: { input: string; output: string }
  Boolean: { input: boolean; output: boolean }
  Int: { input: number; output: number }
  Float: { input: number; output: number }
}

export type Api = {
  __typename?: "API"
  auth?: Maybe<Scalars["String"]>
  category: Scalars["String"]
  cors: Scalars["String"]
  description: Scalars["String"]
  https: Scalars["Boolean"]
  id: Scalars["ID"]
  link: Scalars["String"]
  name: Scalars["String"]
}

export type FilterInput = {
  auth?: InputMaybe<Array<Scalars["String"]>>
  categories?: InputMaybe<Array<Scalars["String"]>>
  cors?: InputMaybe<Array<Scalars["String"]>>
  https?: InputMaybe<Scalars["Boolean"]>
}

export type PaginatedApIs = {
  __typename?: "PaginatedAPIs"
  hasMore: Scalars["Boolean"]
  items: Array<Api>
  totalCount: Scalars["Int"]
}

export type PaginationInput = {
  limit?: InputMaybe<Scalars["Int"]>
  offset?: InputMaybe<Scalars["Int"]>
}

export type Query = {
  __typename?: "Query"
  allAPIs: PaginatedApIs
  apiById?: Maybe<Api>
  categories: Array<Scalars["String"]>
  filterByCategory: PaginatedApIs
  searchAPI: PaginatedApIs
}

export type SortInput = {
  field?: InputMaybe<Scalars["String"]>
  order?: InputMaybe<Scalars["String"]>
}

export type GetAllApisQueryVariables = {
  pagination?: InputMaybe<PaginationInput>
  sort?: InputMaybe<SortInput>
  filter?: InputMaybe<FilterInput>
}

export type GetAllApisQuery = {
  __typename?: "Query"
  allAPIs: {
    __typename?: "PaginatedAPIs"
    items: Array<{
      __typename?: "API"
      id: string
      name: string
      description: string
      category: string
      auth?: string | null
      https: boolean
      cors: string
      link: string
    }>
    totalCount: number
    hasMore: boolean
  }
}

// Query hooks generated from your GraphQL operations
export const GetAllApisDocument = gql`
  query GetAllAPIs($pagination: PaginationInput, $sort: SortInput, $filter: FilterInput) {
    allAPIs(pagination: $pagination, sort: $sort, filter: $filter) {
      items {
        id
        name
        description
        category
        auth
        https
        cors
        link
      }
      totalCount
      hasMore
    }
  }
`

export function useGetAllApisQuery(
  options: Omit<Apollo.QueryHookOptions<GetAllApisQuery, GetAllApisQueryVariables>, "query"> = {},
) {
  return Apollo.useQuery<GetAllApisQuery, GetAllApisQueryVariables>(GetAllApisDocument, options)
}

// Additional generated hooks for other queries...
