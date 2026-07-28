"use client"

import { useState, useMemo } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Info, BarChart2, List, BookOpen, MapIcon, Globe, Search } from "lucide-react"
import { mediaOutlets, internationalMediaOutlets, type MediaOutlet } from "@/lib/media-data"
import { BiasChart } from "@/components/bias-chart"
import { MediaCard } from "@/components/media-card"
import { MediaModal } from "@/components/media-modal"
import { FilterPanel, type FilterState } from "@/components/filter-panel"
import { StatsCards } from "@/components/stats-cards"
import { MediaList } from "@/components/media-list"
import { ResourcesSection } from "@/components/resources-section"
import { LanguageToggle } from "@/components/language-toggle"
import { LanguageProvider, useLanguage } from "@/lib/language-context"

function MediaAtlasContent() {
  const { t } = useLanguage()
  const [selectedMedia, setSelectedMedia] = useState<MediaOutlet | null>(null)
  const [modalOpen, setModalOpen] = useState(false)
  const [filters, setFilters] = useState<FilterState>({
    types: ["Web"],
    ownerTypes: [],
    contentTypes: [],
    minReliability: 0,
    includeInternational: false,
    politicalOnly: true,
  })
  const [searchQuery, setSearchQuery] = useState("")

  const filteredMedia = useMemo(() => {
    // Combine Slovenian and international media if toggle is on
    const allMedia = filters.includeInternational 
      ? [...mediaOutlets, ...internationalMediaOutlets]
      : mediaOutlets
    
    return allMedia.filter((media) => {
      if (filters.types.length > 0) {
        // Check both primary type and additional types array
        const mediaTypes = media.types || []
        const matchesType = filters.types.some(filterType => {
          // Check primary type
          if (filterType === "Print") {
            if (media.type === "Print" || media.type === "Print/Web") return true
          } else if (filterType === "Web") {
            if (media.type === "Web" || media.type === "Print/Web") return true
          } else if (media.type === filterType) {
            return true
          }
          // Check additional types array
          return mediaTypes.includes(filterType as typeof mediaTypes[number])
        })
        if (!matchesType) {
          return false
        }
      }
      if (filters.ownerTypes.length > 0 && !filters.ownerTypes.includes(media.ownerType)) {
        return false
      }
      if (filters.contentTypes.length > 0 && !filters.contentTypes.includes(media.contentType)) {
        return false
      }
      if (media.reliability < filters.minReliability) {
        return false
      }
      if (filters.politicalOnly && !media.isPolitical) {
        return false
      }
      return true
    })
  }, [filters])

  const handleSelectMedia = (media: MediaOutlet) => {
    setSelectedMedia(media)
    setModalOpen(true)
  }

  const slovenianCount = filteredMedia.filter(m => !m.isInternational).length
  const internationalCount = filteredMedia.filter(m => m.isInternational).length

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b border-border bg-card/95 backdrop-blur supports-[backdrop-filter]:bg-card/80">
        <div className="container mx-auto px-4 py-3">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-primary text-primary-foreground">
                <MapIcon className="h-5 w-5" />
              </div>
              <div>
                <h1 className="text-lg font-bold text-foreground leading-tight">{t.appName}</h1>
                <p className="text-xs text-muted-foreground">{t.appSubtitle}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <LanguageToggle />
              <Button variant="outline" size="sm" asChild className="hidden sm:flex">
                <a href="#methodology">
                  <Info className="h-4 w-4 mr-2" />
                  {t.aboutMethodology}
                </a>
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="border-b border-border bg-gradient-to-b from-muted/50 to-background">
        <div className="container mx-auto px-4 py-8">
          <div className="max-w-2xl">
            <h2 className="text-2xl sm:text-3xl font-bold text-foreground mb-3 text-balance leading-tight">
              {t.heroTitle}
            </h2>
            <p className="text-muted-foreground leading-relaxed text-pretty">
              {t.heroDescription}
            </p>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        {/* Stats */}
        <StatsCards data={filteredMedia} />

        <div className="mt-8 grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Left Column - Chart */}
          <div className="lg:col-span-3 space-y-6">
            <Card>
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <div className="flex items-center gap-2">
                    <BarChart2 className="h-5 w-5 text-muted-foreground" />
                    <CardTitle className="text-lg">{t.chartTitle}</CardTitle>
                  </div>
                  {filters.includeInternational && (
                    <div className="flex items-center gap-2">
                      <Badge variant="secondary" className="text-xs">
                        {t.slovenianMedia}: {slovenianCount}
                      </Badge>
                      <Badge variant="outline" className="text-xs">
                        <Globe className="h-3 w-3 mr-1" />
                        {t.internationalMedia}: {internationalCount}
                      </Badge>
                    </div>
                  )}
                </div>
                <CardDescription className="text-sm">
                  {t.chartDescription}
                </CardDescription>
              </CardHeader>
              <CardContent className="pt-0">
                <BiasChart data={filteredMedia} onSelectMedia={handleSelectMedia} minReliability={filters.minReliability} />
              </CardContent>
            </Card>
          </div>

          {/* Right Column - Filters & Top Media */}
          <div className="space-y-6">
            <FilterPanel filters={filters} onFiltersChange={setFilters} />

            
          </div>
        </div>

        {/* Bottom Section - Full List */}
        <section className="mt-12">
          <Tabs defaultValue="grid" className="space-y-6">
            <div className="flex items-center justify-between flex-wrap gap-4">
              <div className="flex items-center gap-3">
                <h3 className="text-xl font-bold">{t.allMediaOutlets}</h3>
                {filters.includeInternational && (
                  <Badge variant="outline" className="text-xs">
                    <Globe className="h-3 w-3 mr-1" />
                    +{internationalCount} {t.internationalMedia.toLowerCase()}
                  </Badge>
                )}
              </div>
              <TabsList className="bg-muted/50">
                <TabsTrigger value="grid" className="gap-2 data-[state=active]:bg-background">
                  <BarChart2 className="h-4 w-4" />
                  {t.grid}
                </TabsTrigger>
                <TabsTrigger value="list" className="gap-2 data-[state=active]:bg-background">
                  <List className="h-4 w-4" />
                  {t.list}
                </TabsTrigger>
              </TabsList>
            </div>

            <TabsContent value="grid" className="mt-0 space-y-4">
              <div className="relative w-full sm:w-72">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder={t.searchPlaceholder}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {filteredMedia
                  .filter(media => 
                    searchQuery === "" || 
                    media.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                    media.owner.toLowerCase().includes(searchQuery.toLowerCase())
                  )
                  .map((media) => (
                  <MediaCard
                    key={`${media.isInternational ? 'int' : 'slo'}-${media.id}`}
                    media={media}
                    onClick={() => handleSelectMedia(media)}
                  />
                ))}
              </div>
              {(() => {
                const searchedMedia = filteredMedia.filter(media => 
                  searchQuery === "" || 
                  media.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                  media.owner.toLowerCase().includes(searchQuery.toLowerCase())
                )
                if (searchedMedia.length === 0) {
                  return (
                    <p className="text-center text-muted-foreground py-8">
                      {t.showing} 0 {t.of} {filteredMedia.length}
                    </p>
                  )
                }
                if (searchQuery) {
                  return (
                    <p className="text-sm text-muted-foreground text-center">
                      {t.showing} {searchedMedia.length} {t.of} {filteredMedia.length}
                    </p>
                  )
                }
                return null
              })()}
            </TabsContent>

            <TabsContent value="list" className="mt-0">
              <MediaList data={filteredMedia} onSelectMedia={handleSelectMedia} />
            </TabsContent>
          </Tabs>
        </section>

        {/* Resources Section */}
        <ResourcesSection />

        {/* Methodology Section */}
        <section id="methodology" className="mt-16 scroll-mt-20">
          <Card className="overflow-hidden">
            <CardHeader className="bg-muted/30 border-b border-border">
              <div className="flex items-center gap-2">
                <BookOpen className="h-5 w-5 text-muted-foreground" />
                <CardTitle>{t.methodology}</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="p-6">
              <div className="grid md:grid-cols-2 gap-8">
                <div className="space-y-2">
                  <h4 className="text-base font-semibold">{t.howBiasDetermined}</h4>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {t.biasExplanation}
                  </p>
                </div>
                <div className="space-y-2">
                  <h4 className="text-base font-semibold">{t.reliabilityScoring}</h4>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {t.reliabilityExplanation}
                  </p>
                </div>
                <div className="space-y-2">
                  <h4 className="text-base font-semibold">{t.dataSources}</h4>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {t.dataSourcesExplanation.split("Pod črto")[0]}
                    <a href="https://podcrto.si" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
                      Pod črto
                    </a>
                    {", "}
                    <a href="https://ostro.si" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
                      Oštro
                    </a>
                    {t.dataSourcesExplanation.split("Oštro")[1]}
                  </p>
                </div>
                <div className="space-y-2">
                  <h4 className="text-base font-semibold">{t.transparencyNote}</h4>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {t.transparencyExplanation}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </section>

        {/* Footer */}
        <footer className="mt-16 pt-8 border-t border-border text-center space-y-2">
          <p className="text-sm text-muted-foreground font-medium">
            {t.footerText}
          </p>
          <p className="text-xs text-muted-foreground">
            {t.footerDisclaimer}
          </p>
        </footer>
      </main>

      {/* Media Detail Modal */}
      <MediaModal
        media={selectedMedia}
        open={modalOpen}
        onOpenChange={setModalOpen}
      />
    </div>
  )
}

export default function Home() {
  return (
    <LanguageProvider>
      <MediaAtlasContent />
    </LanguageProvider>
  )
}
