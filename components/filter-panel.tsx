"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Checkbox } from "@/components/ui/checkbox"
import { Slider } from "@/components/ui/slider"
import { Button } from "@/components/ui/button"
import { Switch } from "@/components/ui/switch"
import { RotateCcw, Globe, Landmark } from "lucide-react"
import { useLanguage } from "@/lib/language-context"

export interface FilterState {
  types: string[]
  ownerTypes: string[]
  contentTypes: string[]
  minReliability: number
  includeInternational: boolean
  politicalOnly: boolean
}

interface FilterPanelProps {
  filters: FilterState
  onFiltersChange: (filters: FilterState) => void
}

const mediaTypes = ["Print", "Web", "TV", "Radio", "Print/Web", "Agency"]
const ownerTypes = ["State-owned", "Private", "Private-Tajkun", "Foreign", "Non-profit"]
const contentTypes = ["News", "Opinion", "Mixed"]

export function FilterPanel({ filters, onFiltersChange }: FilterPanelProps) {
  const { t } = useLanguage()
  
  const typeLabels: Record<string, string> = {
    "Print": t.print,
    "Web": t.web,
    "TV": t.tv,
    "Radio": t.radio,
    "Print/Web": t.printWeb,
    "Agency": t.agency,
  }
  
  const ownerLabels: Record<string, string> = {
    "State-owned": t.stateOwned,
    "Private": t.private,
    "Private-Tajkun": t.privateTajkun,
    "Foreign": t.foreign,
    "Non-profit": t.nonProfit,
  }
  
  const contentLabels: Record<string, string> = {
    "News": t.news,
    "Opinion": t.opinion,
    "Mixed": t.mixed,
  }

  const toggleFilter = (category: "types" | "ownerTypes" | "contentTypes", value: string) => {
    const current = filters[category]
    const updated = current.includes(value)
      ? current.filter((v) => v !== value)
      : [...current, value]
    onFiltersChange({ ...filters, [category]: updated })
  }

  const resetFilters = () => {
    onFiltersChange({
      types: [],
      ownerTypes: [],
      contentTypes: [],
      minReliability: 0,
      includeInternational: false,
      politicalOnly: false,
    })
  }

  const hasActiveFilters = 
    filters.types.length > 0 ||
    filters.ownerTypes.length > 0 ||
    filters.contentTypes.length > 0 ||
    filters.minReliability > 0 ||
    filters.includeInternational ||
    filters.politicalOnly

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-base">{t.filters}</CardTitle>
          {hasActiveFilters && (
            <Button variant="ghost" size="sm" onClick={resetFilters}>
              <RotateCcw className="h-4 w-4 mr-1" />
              {t.reset}
            </Button>
          )}
        </div>
      </CardHeader>
      <CardContent className="space-y-5">
        {/* Political Media Toggle */}
        <div className="space-y-2 pb-4 border-b border-border">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Landmark className="h-4 w-4 text-muted-foreground" />
              <Label htmlFor="political-toggle" className="text-sm font-medium cursor-pointer">
                {t.politicalMediaOnly}
              </Label>
            </div>
            <Switch
              id="political-toggle"
              checked={filters.politicalOnly ?? false}
              onCheckedChange={(checked) =>
                onFiltersChange({ ...filters, politicalOnly: checked })
              }
            />
          </div>
          {filters.politicalOnly && (
            <p className="text-xs text-muted-foreground pl-6">
              {t.politicalNote}
            </p>
          )}
        </div>

        {/* International Media Toggle */}
        <div className="space-y-2 pb-4 border-b border-border">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Globe className="h-4 w-4 text-muted-foreground" />
              <Label htmlFor="international-toggle" className="text-sm font-medium cursor-pointer">
                {t.includeInternational}
              </Label>
            </div>
            <Switch
              id="international-toggle"
              checked={filters.includeInternational}
              onCheckedChange={(checked) =>
                onFiltersChange({ ...filters, includeInternational: checked })
              }
            />
          </div>
          {filters.includeInternational && (
            <p className="text-xs text-muted-foreground pl-6">
              {t.internationalNote}
            </p>
          )}
        </div>

        {/* Media Type */}
        <div className="space-y-2">
          <Label className="text-sm font-medium">{t.mediaType}</Label>
          <div className="grid grid-cols-2 gap-1.5">
            {mediaTypes.map((type) => (
              <div key={type} className="flex items-center gap-2">
                <Checkbox
                  id={`type-${type}`}
                  checked={filters.types.includes(type)}
                  onCheckedChange={() => toggleFilter("types", type)}
                />
                <label
                  htmlFor={`type-${type}`}
                  className="text-xs text-muted-foreground cursor-pointer"
                >
                  {typeLabels[type]}
                </label>
              </div>
            ))}
          </div>
        </div>

        {/* Ownership */}
        <div className="space-y-2">
          <Label className="text-sm font-medium">{t.ownership}</Label>
          <div className="space-y-1.5">
            {ownerTypes.map((type) => (
              <div key={type} className="flex items-center gap-2">
                <Checkbox
                  id={`owner-${type}`}
                  checked={filters.ownerTypes.includes(type)}
                  onCheckedChange={() => toggleFilter("ownerTypes", type)}
                />
                <label
                  htmlFor={`owner-${type}`}
                  className="text-xs text-muted-foreground cursor-pointer"
                >
                  {ownerLabels[type]}
                </label>
              </div>
            ))}
          </div>
        </div>

        {/* Content Type */}
        <div className="space-y-2">
          <Label className="text-sm font-medium">{t.contentFocus}</Label>
          <div className="flex flex-wrap gap-x-3 gap-y-1.5">
            {contentTypes.map((type) => (
              <div key={type} className="flex items-center gap-2">
                <Checkbox
                  id={`content-${type}`}
                  checked={filters.contentTypes.includes(type)}
                  onCheckedChange={() => toggleFilter("contentTypes", type)}
                />
                <label
                  htmlFor={`content-${type}`}
                  className="text-xs text-muted-foreground cursor-pointer"
                >
                  {contentLabels[type]}
                </label>
              </div>
            ))}
          </div>
        </div>

        {/* Reliability Slider */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label className="text-sm font-medium">{t.minReliability}</Label>
            <span className="text-xs text-muted-foreground font-medium">
              {Math.round(filters.minReliability * 100)}%
            </span>
          </div>
          <Slider
            value={[filters.minReliability]}
            onValueChange={([value]) =>
              onFiltersChange({ ...filters, minReliability: value })
            }
            max={1}
            step={0.1}
            className="w-full"
          />
        </div>
      </CardContent>
    </Card>
  )
}
