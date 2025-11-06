import { ApolloServer } from "@apollo/server"
import { startServerAndCreateNextHandler } from "@as-integrations/next"
import { gql } from "graphql-tag"
import publicApis from "@/data/full-public-apis.json"

// Force dynamic rendering to prevent bundling issues
export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

// Define GraphQL schema with enhanced types and pagination
const typeDefs = gql`
  type API {
    id: ID!
    name: String!
    description: String!
    category: String!
    auth: String
    https: Boolean!
    cors: String!
    link: String!
  }

  enum SortField {
    NAME
    CATEGORY
  }

  enum SortDirection {
    ASC
    DESC
  }

  input SortInput {
    field: SortField!
    direction: SortDirection!
  }

  input FilterInput {
    auth: [String!]
    https: Boolean
    cors: [String!]
    categories: [String!]
  }

  input PaginationInput {
    limit: Int = 10
    offset: Int = 0
  }

  type PaginatedAPIs {
    items: [API!]!
    totalCount: Int!
    hasMore: Boolean!
  }

  type Query {
    allAPIs(
      pagination: PaginationInput
      sort: SortInput
      filter: FilterInput
    ): PaginatedAPIs!
    
    searchAPI(
      name: String!
      pagination: PaginationInput
      sort: SortInput
      filter: FilterInput
    ): PaginatedAPIs!
    
    filterByCategory(
      category: String!
      pagination: PaginationInput
      sort: SortInput
      filter: FilterInput
    ): PaginatedAPIs!
    
    categories: [String!]!
    
    apiById(id: ID!): API
  }
`

// Define TypeScript interfaces
interface ApiItem {
  id: string
  name: string
  description: string
  category: string
  auth?: string
  https: boolean
  cors: string
  link: string
  [key: string]: any
}

interface PaginationInputType {
  limit?: number
  offset?: number
}

interface SortInputType {
  field: string
  direction: string
}

interface FilterInputType {
  auth?: string[]
  https?: boolean
  cors?: string[]
  categories?: string[]
}

interface ResolverContext {
  [key: string]: any
}

// Add IDs to APIs for reference
const apisWithIds: ApiItem[] = publicApis.map((api: any, index: number) => ({
  id: `api-${index}`,
  ...api,
}))

// Helper function to apply pagination
function applyPagination(data: ApiItem[], pagination?: PaginationInputType) {
  const { limit = 10, offset = 0 } = pagination || {}
  return {
    items: data.slice(offset, offset + limit),
    totalCount: data.length,
    hasMore: offset + limit < data.length,
  }
}

// Helper function to apply sorting
function applySort(data: ApiItem[], sort?: SortInputType) {
  if (!sort) return data

  const { field, direction } = sort
  const sortMultiplier = direction === "DESC" ? -1 : 1

  return [...data].sort((a, b) => {
    let valueA: string, valueB: string

    if (field === "NAME") {
      valueA = a.name.toLowerCase()
      valueB = b.name.toLowerCase()
    } else if (field === "CATEGORY") {
      valueA = a.category.toLowerCase()
      valueB = b.category.toLowerCase()
    } else {
      valueA = ''
      valueB = ''
    }

    if (valueA < valueB) return -1 * sortMultiplier
    if (valueA > valueB) return 1 * sortMultiplier
    return 0
  })
}

// Helper function to apply filters
function applyFilter(data: ApiItem[], filter?: FilterInputType) {
  if (!filter) return data

  let filteredData = [...data]

  if (filter.auth && filter.auth.length > 0) {
    filteredData = filteredData.filter((api) => filter.auth!.includes(api.auth || ""))
  }

  if (filter.https !== undefined) {
    filteredData = filteredData.filter((api) => api.https === filter.https)
  }

  if (filter.cors && filter.cors.length > 0) {
    filteredData = filteredData.filter((api) => filter.cors!.includes(api.cors))
  }

  if (filter.categories && filter.categories.length > 0) {
    filteredData = filteredData.filter((api) => filter.categories!.includes(api.category))
  }

  return filteredData
}

// Define resolvers with enhanced functionality
const resolvers = {
  Query: {
    allAPIs: (_: ResolverContext, { pagination, sort, filter }: { pagination?: PaginationInputType; sort?: SortInputType; filter?: FilterInputType }) => {
      let data = apisWithIds

      if (filter) {
        data = applyFilter(data, filter)
      }

      if (sort) {
        data = applySort(data, sort)
      }

      return applyPagination(data, pagination)
    },

    searchAPI: (_: ResolverContext, { name, pagination, sort, filter }: { name: string; pagination?: PaginationInputType; sort?: SortInputType; filter?: FilterInputType }) => {
      const searchTerm = name.toLowerCase()
      let data = apisWithIds.filter(
        (api) => api.name.toLowerCase().includes(searchTerm) || api.description.toLowerCase().includes(searchTerm),
      )

      if (filter) {
        data = applyFilter(data, filter)
      }

      if (sort) {
        data = applySort(data, sort)
      }

      return applyPagination(data, pagination)
    },

    filterByCategory: (_: ResolverContext, { category, pagination, sort, filter }: { category: string; pagination?: PaginationInputType; sort?: SortInputType; filter?: FilterInputType }) => {
      let data = apisWithIds.filter((api) => api.category.toLowerCase() === category.toLowerCase())

      if (filter) {
        data = applyFilter(data, filter)
      }

      if (sort) {
        data = applySort(data, sort)
      }

      return applyPagination(data, pagination)
    },

    categories: () => {
      const categories = new Set(apisWithIds.map((api) => api.category))
      return Array.from(categories).sort()
    },

    apiById: (_: ResolverContext, { id }: { id: string }) => {
      return apisWithIds.find((api) => api.id === id)
    },
  },
}

// Create Apollo Server
const server = new ApolloServer({
  typeDefs,
  resolvers,
})

// Export the handler
const handler = startServerAndCreateNextHandler(server)

export { handler as GET, handler as POST }
