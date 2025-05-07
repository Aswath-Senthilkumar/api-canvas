import { ApolloServer } from "@apollo/server"
import { startServerAndCreateNextHandler } from "@as-integrations/next"
import { gql } from "graphql-tag"
import publicApis from "@/data/public-apis.json"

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

// Add IDs to APIs for reference
const apisWithIds = publicApis.map((api, index) => ({
  id: `api-${index}`,
  ...api,
}))

// Helper function to apply pagination
function applyPagination(data, pagination) {
  const { limit = 10, offset = 0 } = pagination || {}
  return {
    items: data.slice(offset, offset + limit),
    totalCount: data.length,
    hasMore: offset + limit < data.length,
  }
}

// Helper function to apply sorting
function applySort(data, sort) {
  if (!sort) return data

  const { field, direction } = sort
  const sortMultiplier = direction === "DESC" ? -1 : 1

  return [...data].sort((a, b) => {
    let valueA, valueB

    if (field === "NAME") {
      valueA = a.name.toLowerCase()
      valueB = b.name.toLowerCase()
    } else if (field === "CATEGORY") {
      valueA = a.category.toLowerCase()
      valueB = b.category.toLowerCase()
    }

    if (valueA < valueB) return -1 * sortMultiplier
    if (valueA > valueB) return 1 * sortMultiplier
    return 0
  })
}

// Helper function to apply filters
function applyFilter(data, filter) {
  if (!filter) return data

  let filteredData = [...data]

  if (filter.auth && filter.auth.length > 0) {
    filteredData = filteredData.filter((api) => filter.auth.includes(api.auth || ""))
  }

  if (filter.https !== undefined) {
    filteredData = filteredData.filter((api) => api.https === filter.https)
  }

  if (filter.cors && filter.cors.length > 0) {
    filteredData = filteredData.filter((api) => filter.cors.includes(api.cors))
  }

  if (filter.categories && filter.categories.length > 0) {
    filteredData = filteredData.filter((api) => filter.categories.includes(api.category))
  }

  return filteredData
}

// Define resolvers with enhanced functionality
const resolvers = {
  Query: {
    allAPIs: (_, { pagination, sort, filter }) => {
      let data = apisWithIds

      if (filter) {
        data = applyFilter(data, filter)
      }

      if (sort) {
        data = applySort(data, sort)
      }

      return applyPagination(data, pagination)
    },

    searchAPI: (_, { name, pagination, sort, filter }) => {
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

    filterByCategory: (_, { category, pagination, sort, filter }) => {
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

    apiById: (_, { id }) => {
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
