"use client"

import { useState } from "react"
import { Filter, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Badge } from "@/components/ui/badge"

type FilterOption = {
  id: string
  label: string
}

type FilterSection = {
  id: string
  title: string
  options: FilterOption[]
}

type AdvancedFilterProps = {
  sections: FilterSection[]
  selectedFilters: Record<string, string[]>
  onChange: (filters: Record<string, string[]>) => void
}

export function AdvancedFilter({ sections, selectedFilters, onChange }: AdvancedFilterProps) {
  const [open, setOpen] = useState(false)
  const [localFilters, setLocalFilters] = useState<Record<string, string[]>>(selectedFilters)

  const activeFilterCount = Object.values(selectedFilters).flat().length

  const handleToggleFilter = (sectionId: string, optionId: string) => {
    setLocalFilters((prev) => {
      const sectionFilters = prev[sectionId] || []
      const updated = sectionFilters.includes(optionId)
        ? sectionFilters.filter((id) => id !== optionId)
        : [...sectionFilters, optionId]

      return {
        ...prev,
        [sectionId]: updated,
      }
    })
  }

  const handleApply = () => {
    onChange(localFilters)
    setOpen(false)
  }

  const handleReset = () => {
    const emptyFilters = sections.reduce(
      (acc, section) => {
        acc[section.id] = []
        return acc
      },
      {} as Record<string, string[]>,
    )

    setLocalFilters(emptyFilters)
    onChange(emptyFilters)
  }

  const handleRemoveFilter = (sectionId: string, optionId: string) => {
    const updated = {
      ...selectedFilters,
      [sectionId]: selectedFilters[sectionId].filter((id) => id !== optionId),
    }
    onChange(updated)
    setLocalFilters(updated)
  }

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center gap-2">
        <Popover open={open} onOpenChange={setOpen}>
          <PopoverTrigger asChild>
            <Button variant="outline" size="sm" className="h-8 gap-1">
              <Filter className="h-3.5 w-3.5" />
              <span>Filters</span>
              {activeFilterCount > 0 && (
                <Badge variant="secondary" className="ml-1 rounded-sm px-1 font-normal">
                  {activeFilterCount}
                </Badge>
              )}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-[340px] p-0" align="start">
            <div className="flex items-center justify-between px-4 py-2 border-b">
              <h4 className="font-medium">Filters</h4>
              <Button variant="ghost" size="sm" onClick={handleReset} className="h-8 px-2 text-xs">
                Reset
              </Button>
            </div>
            <div className="p-0">
              {sections.map((section) => (
                <div key={section.id} className="px-4 py-2 border-b last:border-0">
                  <h5 className="mb-2 text-sm font-medium">{section.title}</h5>
                  <div className="grid gap-1.5">
                    {section.options.map((option) => (
                      <div key={option.id} className="flex items-center space-x-2">
                        <Checkbox
                          id={`filter-${section.id}-${option.id}`}
                          checked={(localFilters[section.id] || []).includes(option.id)}
                          onCheckedChange={() => handleToggleFilter(section.id, option.id)}
                        />
                        <label
                          htmlFor={`filter-${section.id}-${option.id}`}
                          className="text-sm leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                        >
                          {option.label}
                        </label>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
            <div className="flex items-center justify-between p-4 border-t">
              <Button variant="ghost" size="sm" onClick={() => setOpen(false)}>
                Cancel
              </Button>
              <Button size="sm" onClick={handleApply}>
                Apply Filters
              </Button>
            </div>
          </PopoverContent>
        </Popover>

        {activeFilterCount > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {Object.entries(selectedFilters).map(([sectionId, optionIds]) =>
              optionIds.map((optionId) => {
                const section = sections.find((s) => s.id === sectionId)
                const option = section?.options.find((o) => o.id === optionId)
                if (!section || !option) return null

                return (
                  <Badge
                    key={`${sectionId}-${optionId}`}
                    variant="outline"
                    className="flex items-center gap-1 px-2 py-0 h-8"
                  >
                    <span className="text-xs font-normal text-muted-foreground">{section.title}:</span>
                    <span className="text-xs">{option.label}</span>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleRemoveFilter(sectionId, optionId)}
                      className="h-4 w-4 p-0 ml-1 text-muted-foreground hover:text-foreground"
                    >
                      <X className="h-3 w-3" />
                      <span className="sr-only">Remove filter</span>
                    </Button>
                  </Badge>
                )
              }),
            )}

            {activeFilterCount > 0 && (
              <Button variant="ghost" size="sm" onClick={handleReset} className="h-8 px-2 text-xs">
                Clear all
              </Button>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
