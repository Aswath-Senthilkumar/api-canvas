"use client";

// Force dynamic rendering to prevent build-time SSR issues
export const dynamic = 'force-dynamic';

import { useState, useEffect, useRef } from "react";
import { useQuery } from "@apollo/client";
import { gql } from "@apollo/client";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Search, Filter } from "lucide-react";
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
const ITEMS_PER_PAGE = 12;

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
  const [mounted, setMounted] = useState(false);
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
  const [categorySearchTerm, setCategorySearchTerm] = useState("");
  const [showCategoryDropdown, setShowCategoryDropdown] = useState(false);
  const categoryDropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <main className="container mx-auto px-4 py-8">
        <div className="flex flex-col items-center mb-12">
          <h1 className="text-4xl font-bold mb-2 text-center">API Canvas</h1>
          <p className="text-xl text-muted-foreground mb-8 text-center">
            Loading...
          </p>
        </div>
      </main>
    );
  }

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
    skip: typeof window === "undefined",
  });

  // Get categories
  const { data: categoriesData } = useQuery(GET_CATEGORIES, {
    skip: typeof window === "undefined",
  });

  // Search APIs
  const { data: searchData, loading: searchLoading } = useQuery(SEARCH_API, {
    variables: {
      name: debouncedSearchTerm,
      pagination: paginationVariables,
    },
    skip: !debouncedSearchTerm || activeTab !== "search" || typeof window === "undefined",
  });

  // Filter APIs by category
  const { data: categoryData, loading: categoryLoading } = useQuery(
    FILTER_BY_CATEGORY,
    {
      variables: {
        category: selectedCategory,
        pagination: paginationVariables,
      },
      skip: !selectedCategory || activeTab !== "category" || typeof window === "undefined",
    }
  );

  // Filter categories based on search term
  const filteredCategories = categoriesData?.categories
    ? categoriesData.categories.filter((category: string) =>
        category.toLowerCase().includes(categorySearchTerm.toLowerCase())
      )
    : [];

  // Handle clicking outside the dropdown to close it
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        categoryDropdownRef.current &&
        !categoryDropdownRef.current.contains(event.target as Node)
      ) {
        setShowCategoryDropdown(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [categoryDropdownRef]);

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
          <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center mb-4 gap-3">
            <TabsList className="w-full sm:w-auto">
              <TabsTrigger value="all">All APIs</TabsTrigger>
              <TabsTrigger value="search" disabled={!debouncedSearchTerm}>
                Search Results
              </TabsTrigger>
              <TabsTrigger value="category" disabled={!selectedCategory}>
                Category
              </TabsTrigger>
            </TabsList>

            <div
              className="flex items-center relative self-start sm:self-auto"
              ref={categoryDropdownRef}
            >
              <Filter className="mr-2 h-4 w-4 text-muted-foreground hidden sm:block" />
              <button
                onClick={() => setShowCategoryDropdown(!showCategoryDropdown)}
                className="flex items-center justify-between w-[180px] rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
              >
                <span className="truncate">
                  {selectedCategory || "Select category"}
                </span>
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="24"
                  height="24"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="h-4 w-4 opacity-50"
                >
                  <path d="m6 9 6 6 6-6" />
                </svg>
              </button>

              {showCategoryDropdown && (
                <div className="absolute left-0 sm:right-0 sm:left-auto top-full z-10 mt-1 w-[280px] max-w-[90vw] rounded-md border bg-popover p-0 text-popover-foreground shadow-md">
                  <div className="p-2">
                    <div className="relative">
                      <Search className="absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                      <Input
                        type="text"
                        placeholder="Search categories..."
                        className="pl-8"
                        value={categorySearchTerm}
                        onChange={(e) => setCategorySearchTerm(e.target.value)}
                        autoFocus
                      />
                    </div>
                  </div>
                  <div className="max-h-[300px] overflow-auto p-1">
                    {filteredCategories.length === 0 ? (
                      <div className="py-6 text-center text-sm">
                        No categories found
                      </div>
                    ) : (
                      filteredCategories.map((category: string) => (
                        <button
                          key={category}
                          className={`relative flex w-full cursor-default select-none items-center rounded-sm py-1.5 pl-8 pr-2 text-sm outline-none hover:bg-accent hover:text-accent-foreground ${
                            selectedCategory === category
                              ? "bg-accent text-accent-foreground"
                              : ""
                          }`}
                          onClick={() => {
                            handleCategoryChange(category);
                            setShowCategoryDropdown(false);
                            setCategorySearchTerm("");
                          }}
                        >
                          {selectedCategory === category && (
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              width="24"
                              height="24"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="2"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              className="absolute left-2 h-4 w-4"
                            >
                              <path d="M20 6 9 17l-5-5" />
                            </svg>
                          )}
                          {category}
                        </button>
                      ))
                    )}
                  </div>
                </div>
              )}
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
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {[...Array(6)].map((_, i) => (
          <Card key={i} className="overflow-hidden h-[320px]">
            <CardHeader className="pb-2">
              <Skeleton className="h-6 w-3/4 mb-2" />
              <Skeleton className="h-4 w-1/2" />
            </CardHeader>
            <CardContent>
              <Skeleton className="h-20 w-full" />
            </CardContent>
            <CardFooter className="border-t pt-4 mt-auto">
              <Skeleton className="h-[112px] w-full" />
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
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {data.map((api, index) => (
        <ApiCard key={index} api={api} />
      ))}
    </div>
  );
}
