"use client";

import { useState, useEffect } from "react";
import { useQuery } from "@apollo/client";
import { gql } from "@apollo/client";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Search, Filter } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
} from "@/components/ui/card";
import { ApolloWrapper } from "@/lib/apollo-wrapper";
import { ApiCard } from "@/components/api-card";
import { AdvancedFilter } from "@/components/advanced-filter";
import { PaginationControls } from "@/components/pagination-controls";

// Number of items per page
const ITEMS_PER_PAGE = 9;

// GraphQL queries
const GET_ALL_APIS = gql`
  query GetAllAPIs($pagination: PaginationInput) {
    allAPIs(pagination: $pagination) {
      items {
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
`;

const SEARCH_API = gql`
  query SearchAPI($name: String!, $pagination: PaginationInput) {
    searchAPI(name: $name, pagination: $pagination) {
      items {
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
`;

const FILTER_BY_CATEGORY = gql`
  query FilterByCategory($category: String!, $pagination: PaginationInput) {
    filterByCategory(category: $category, pagination: $pagination) {
      items {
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
`;

const GET_CATEGORIES = gql`
  query GetCategories {
    categories
  }
`;

export default function Home() {
  return (
    <ApolloWrapper>
      <HomePage />
    </ApolloWrapper>
  );
}

function HomePage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [activeTab, setActiveTab] = useState("all");
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [filters, setFilters] = useState<Record<string, string[]>>({
    auth: [],
    cors: [],
    https: [],
  });

  // Reset page when tab, search term, or category changes
  useEffect(() => {
    setCurrentPage(1);
  }, [activeTab, debouncedSearchTerm, selectedCategory]);

  // Debounce search term
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearchTerm(searchTerm);
      if (searchTerm) {
        setActiveTab("search");
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [searchTerm]);

  // Calculate pagination variables
  const paginationVariables = {
    limit: ITEMS_PER_PAGE,
    offset: (currentPage - 1) * ITEMS_PER_PAGE,
  };

  // Get all APIs
  const { data: allData, loading: allLoading } = useQuery(GET_ALL_APIS, {
    variables: {
      pagination: paginationVariables,
    },
  });

  // Get categories
  const { data: categoriesData } = useQuery(GET_CATEGORIES);

  // Search APIs
  const { data: searchData, loading: searchLoading } = useQuery(SEARCH_API, {
    variables: {
      name: debouncedSearchTerm,
      pagination: paginationVariables,
    },
    skip: !debouncedSearchTerm || activeTab !== "search",
  });

  // Filter APIs by category
  const { data: categoryData, loading: categoryLoading } = useQuery(
    FILTER_BY_CATEGORY,
    {
      variables: {
        category: selectedCategory,
        pagination: paginationVariables,
      },
      skip: !selectedCategory || activeTab !== "category",
    }
  );

  const handleCategoryChange = (value: string) => {
    setSelectedCategory(value);
    setActiveTab("category");
  };

  // Get the appropriate data and total count based on active tab
  const getActiveData = () => {
    switch (activeTab) {
      case "search":
        return {
          items: searchData?.searchAPI?.items || [],
          totalCount: searchData?.searchAPI?.totalCount || 0,
          loading: searchLoading,
        };
      case "category":
        return {
          items: categoryData?.filterByCategory?.items || [],
          totalCount: categoryData?.filterByCategory?.totalCount || 0,
          loading: categoryLoading,
        };
      default:
        return {
          items: allData?.allAPIs?.items || [],
          totalCount: allData?.allAPIs?.totalCount || 0,
          loading: allLoading,
        };
    }
  };

  const { items: displayData, totalCount, loading } = getActiveData();

  // Apply client-side filters
  let filteredData = displayData;
  if (filteredData) {
    if (filters.auth.length > 0) {
      filteredData = filteredData.filter(
        (api: any) =>
          filters.auth.length === 0 || filters.auth.includes(api.auth || "none")
      );
    }

    if (filters.cors.length > 0) {
      filteredData = filteredData.filter(
        (api: any) =>
          filters.cors.length === 0 || filters.cors.includes(api.cors)
      );
    }

    if (filters.https.length > 0) {
      filteredData = filteredData.filter(
        (api: any) =>
          filters.https.length === 0 ||
          (filters.https.includes("yes") && api.https) ||
          (filters.https.includes("no") && !api.https)
      );
    }
  }

  // Calculate total pages
  const totalPages = Math.ceil(totalCount / ITEMS_PER_PAGE);

  // Handle page change
  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Prepare filter sections
  const filterSections = [
    {
      id: "auth",
      title: "Authentication",
      options: [
        { id: "none", label: "None" },
        { id: "apiKey", label: "API Key" },
        { id: "OAuth", label: "OAuth" },
      ],
    },
    {
      id: "cors",
      title: "CORS",
      options: [
        { id: "yes", label: "Supported" },
        { id: "no", label: "Not Supported" },
        { id: "unknown", label: "Unknown" },
      ],
    },
    {
      id: "https",
      title: "HTTPS",
      options: [
        { id: "yes", label: "Supported" },
        { id: "no", label: "Not Supported" },
      ],
    },
  ];

  return (
    <main className="container mx-auto px-4 py-8">
      <div className="flex flex-col items-center mb-12">
        <h1 className="text-4xl font-bold mb-2 text-center">API Canvas</h1>
        <p className="text-xl text-muted-foreground mb-8 text-center">
          Explore and discover public APIs
        </p>

        <div className="w-full max-w-3xl mb-8">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
            <Input
              type="text"
              placeholder="Search APIs by name or description..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>

        <div className="w-full max-w-3xl mb-6">
          <AdvancedFilter
            sections={filterSections}
            selectedFilters={filters}
            onChange={setFilters}
          />
        </div>

        <Tabs
          value={activeTab}
          onValueChange={setActiveTab}
          className="w-full max-w-3xl"
        >
          <div className="flex justify-between items-center mb-4">
            <TabsList>
              <TabsTrigger value="all">All APIs</TabsTrigger>
              <TabsTrigger value="search" disabled={!debouncedSearchTerm}>
                Search Results
              </TabsTrigger>
              <TabsTrigger value="category" disabled={!selectedCategory}>
                Category
              </TabsTrigger>
            </TabsList>

            <div className="flex items-center">
              <Filter className="mr-2 h-4 w-4 text-muted-foreground" />
              <Select
                value={selectedCategory}
                onValueChange={handleCategoryChange}
              >
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="Select category" />
                </SelectTrigger>
                <SelectContent>
                  {categoriesData?.categories.map((category: string) => (
                    <SelectItem key={category} value={category}>
                      {category}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <TabsContent value="all" className="mt-0">
            <ApiList data={filteredData} loading={loading} />
          </TabsContent>

          <TabsContent value="search" className="mt-0">
            <ApiList data={filteredData} loading={loading} />
          </TabsContent>

          <TabsContent value="category" className="mt-0">
            <ApiList data={filteredData} loading={loading} />
          </TabsContent>
        </Tabs>

        {totalPages > 1 && (
          <PaginationControls
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={handlePageChange}
          />
        )}
      </div>
    </main>
  );
}

function ApiList({ data, loading }: { data: any[]; loading: boolean }) {
  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {[...Array(6)].map((_, i) => (
          <Card key={i} className="overflow-hidden">
            <CardHeader className="pb-2">
              <Skeleton className="h-6 w-3/4 mb-2" />
              <Skeleton className="h-4 w-1/2" />
            </CardHeader>
            <CardContent>
              <Skeleton className="h-20 w-full" />
            </CardContent>
            <CardFooter>
              <Skeleton className="h-8 w-full" />
            </CardFooter>
          </Card>
        ))}
      </div>
    );
  }

  if (!data || data.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-xl text-muted-foreground">No APIs found</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {data.map((api, index) => (
        <ApiCard key={index} api={api} />
      ))}
    </div>
  );
}
