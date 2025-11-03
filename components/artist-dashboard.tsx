"use client"

import type React from "react"
import { useState } from "react"
import { Search, Loader2, ArrowLeft } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import useSWR from "swr"

interface Creator {
  favorited: number
  id: string
  indexed: number
  name: string
  service: string
  updated: number
}

interface CreatorProfile {
  id: string
  public_id: string
  service: string
  name: string
  indexed: string
  updated: string
}

interface Post {
  id: string
  user: string
  service: string
  title: string
  content: string
  embed: Record<string, unknown>
  shared_file: boolean
  added: string
  published: string
  edited: string
  file: {
    name: string
    path: string
  } | null
  attachments: Array<{
    name: string
    path: string
  }>
}

const fetcher = (url: string) => {
  console.log("[v0] Fetching:", url)
  return fetch(url)
    .then((res) => {
      console.log("[v0] Response status:", res.status)
      if (!res.ok) {
        throw new Error(`HTTP error! status: ${res.status}`)
      }
      return res.json()
    })
    .then((data) => {
      console.log("[v0] Data received:", Array.isArray(data) ? `${data.length} items` : "object")
      return data
    })
    .catch((error) => {
      console.error("[v0] Fetch error:", error)
      throw error
    })
}

export default function ArtistDashboard() {
  const [searchQuery, setSearchQuery] = useState("")
  const [serviceFilter, setServiceFilter] = useState<string>("all")
  const [selectedCreator, setSelectedCreator] = useState<Creator | null>(null)
  const [postSearchQuery, setPostSearchQuery] = useState("")
  const [postOffset, setPostOffset] = useState(0)

  const {
    data: allCreators,
    error: creatorsError,
    isLoading: creatorsLoading,
  } = useSWR<Creator[]>("/api/creators", fetcher, {
    revalidateOnFocus: false,
    dedupingInterval: 300000,
  })

  const {
    data: creatorProfile,
    error: profileError,
    isLoading: profileLoading,
  } = useSWR<CreatorProfile>(
    selectedCreator ? `/api/profile/${selectedCreator.service}/${selectedCreator.id}` : null,
    fetcher,
    {
      revalidateOnFocus: false,
      dedupingInterval: 300000,
    },
  )

  const {
    data: posts,
    error: postsError,
    isLoading: postsLoading,
  } = useSWR<Post[]>(
    selectedCreator
      ? `/api/posts/${selectedCreator.service}/${selectedCreator.id}?o=${postOffset}`
      : postSearchQuery
        ? `/api/posts?q=${encodeURIComponent(postSearchQuery)}&o=${postOffset}`
        : null,
    fetcher,
    {
      revalidateOnFocus: false,
      dedupingInterval: 60000,
    },
  )

  const filteredCreators = allCreators?.filter((creator) => {
    const matchesSearch = searchQuery ? creator.name.toLowerCase().includes(searchQuery.toLowerCase()) : true
    const matchesService = serviceFilter === "all" ? true : creator.service === serviceFilter
    return matchesSearch && matchesService
  })

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
  }

  const handleCreatorClick = (creator: Creator) => {
    setSelectedCreator(creator)
    setPostOffset(0)
  }

  const handleBackToCreators = () => {
    setSelectedCreator(null)
    setPostSearchQuery("")
    setPostOffset(0)
  }

  const handleNextPage = () => {
    setPostOffset((prev) => prev + 50)
  }

  const handlePrevPage = () => {
    setPostOffset((prev) => Math.max(0, prev - 50))
  }

  if (selectedCreator) {
    return (
      <div className="min-h-screen bg-background">
        <header className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-50">
          <div className="container mx-auto px-4 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <Button variant="ghost" size="sm" onClick={handleBackToCreators}>
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Back
                </Button>
                <div>
                  <h1 className="text-2xl font-bold text-foreground">{selectedCreator.name}</h1>
                  {profileLoading ? (
                    <p className="text-sm text-muted-foreground">Loading profile...</p>
                  ) : profileError ? (
                    <p className="text-sm text-muted-foreground">
                      {selectedCreator.favorited} favorites • {selectedCreator.indexed} posts
                    </p>
                  ) : creatorProfile ? (
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <span>ID: {creatorProfile.public_id}</span>
                      <span>•</span>
                      <span>Updated: {new Date(creatorProfile.updated).toLocaleDateString()}</span>
                      <span>•</span>
                      <span>Indexed: {new Date(creatorProfile.indexed).toLocaleDateString()}</span>
                    </div>
                  ) : (
                    <p className="text-sm text-muted-foreground">
                      {selectedCreator.favorited} favorites • {selectedCreator.indexed} posts
                    </p>
                  )}
                </div>
              </div>
              <Badge variant="outline" className="text-xs">
                {selectedCreator.service}
              </Badge>
            </div>
          </div>
        </header>

        <div className="container mx-auto px-4 py-8">
          {postsLoading && (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          )}

          {postsError && (
            <div className="text-center py-12">
              <p className="text-destructive">Error loading posts. Please try again.</p>
            </div>
          )}

          {!postsLoading && !postsError && posts && posts.length === 0 && (
            <div className="text-center py-12">
              <p className="text-muted-foreground">No posts found for this creator.</p>
            </div>
          )}

          {!postsLoading && !postsError && posts && posts.length > 0 && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {posts.map((post) => (
                  <Card
                    key={post.id}
                    className="group overflow-hidden bg-card border-border hover:border-primary/50 transition-all duration-300"
                  >
                    {post.file && (
                      <div className="aspect-video bg-secondary/50 relative overflow-hidden">
                        <img
                          src={`https://coomer.st${post.file.path}`}
                          alt={post.title || "Post image"}
                          className="w-full h-full object-cover"
                          crossOrigin="anonymous"
                        />
                      </div>
                    )}

                    <div className="p-4 space-y-2">
                      <h3 className="font-semibold text-foreground line-clamp-2">{post.title || "Untitled Post"}</h3>

                      {post.content && (
                        <div
                          className="text-sm text-muted-foreground line-clamp-3"
                          dangerouslySetInnerHTML={{
                            __html: post.content.replace(/<[^>]*>/g, "").substring(0, 150),
                          }}
                        />
                      )}

                      <div className="flex items-center justify-between text-xs text-muted-foreground pt-2">
                        <span>{new Date(post.published).toLocaleDateString()}</span>
                        {post.attachments.length > 0 && (
                          <Badge variant="secondary" className="text-xs">
                            {post.attachments.length} attachments
                          </Badge>
                        )}
                      </div>
                    </div>
                  </Card>
                ))}
              </div>

              <div className="flex items-center justify-center gap-4">
                <Button onClick={handlePrevPage} disabled={postOffset === 0} variant="outline">
                  Previous
                </Button>
                <span className="text-sm text-muted-foreground">Page {postOffset / 50 + 1}</span>
                <Button onClick={handleNextPage} disabled={posts.length < 50} variant="outline">
                  Next
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-bold text-foreground">Artists Dashboard</h1>
            <Badge variant="outline" className="text-xs">
              Coomer API
            </Badge>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        <div className="max-w-3xl mx-auto space-y-6">
          <div className="text-center space-y-2">
            <h2 className="text-3xl font-bold text-balance">Find Artists</h2>
            <p className="text-muted-foreground text-pretty">
              Search for your favorite content creators across multiple platforms
            </p>
          </div>

          <form onSubmit={handleSearch} className="space-y-4">
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  type="text"
                  placeholder="Search artists..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 bg-card border-border text-foreground placeholder:text-muted-foreground"
                />
              </div>
            </div>

            <div className="flex gap-2 flex-wrap">
              <Button
                type="button"
                variant={serviceFilter === "all" ? "default" : "outline"}
                size="sm"
                onClick={() => setServiceFilter("all")}
                className={serviceFilter === "all" ? "bg-primary" : ""}
              >
                All
              </Button>
              {["onlyfans", "fansly", "patreon", "fanbox"].map((s) => (
                <Button
                  key={s}
                  type="button"
                  variant={serviceFilter === s ? "default" : "outline"}
                  size="sm"
                  onClick={() => setServiceFilter(s)}
                  className={serviceFilter === s ? "bg-primary" : ""}
                >
                  {s.charAt(0).toUpperCase() + s.slice(1)}
                </Button>
              ))}
            </div>
          </form>
        </div>

        <div className="mt-12">
          {creatorsLoading && (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          )}

          {creatorsError && (
            <div className="text-center py-12">
              <p className="text-destructive">Error loading creators. Please try again.</p>
            </div>
          )}

          {!creatorsLoading && !creatorsError && filteredCreators && filteredCreators.length === 0 && (
            <div className="text-center py-12">
              <p className="text-muted-foreground">No creators found. Try a different search.</p>
            </div>
          )}

          {!creatorsLoading && !creatorsError && filteredCreators && filteredCreators.length > 0 && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-xl font-semibold">
                  Results <span className="text-muted-foreground">({filteredCreators.length})</span>
                </h3>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {filteredCreators.slice(0, 100).map((creator) => (
                  <Card
                    key={`${creator.service}-${creator.id}`}
                    onClick={() => handleCreatorClick(creator)}
                    className="group overflow-hidden bg-card border-border hover:border-primary/50 transition-all duration-300 cursor-pointer"
                  >
                    <div className="aspect-square bg-secondary/50 relative overflow-hidden">
                      <div className="absolute inset-0 bg-gradient-to-br from-primary/20 to-accent/20 opacity-0 group-hover:opacity-100 transition-opacity" />
                      <div className="absolute inset-0 flex items-center justify-center">
                        <div className="w-20 h-20 rounded-full bg-primary/20 flex items-center justify-center">
                          <span className="text-3xl font-bold text-primary">
                            {creator.name.charAt(0).toUpperCase()}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="p-4 space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <h4 className="font-semibold text-foreground truncate flex-1">{creator.name}</h4>
                        <Badge variant="secondary" className="text-xs shrink-0">
                          {creator.service}
                        </Badge>
                      </div>

                      <div className="flex items-center justify-between text-sm text-muted-foreground">
                        <span>{creator.favorited} favorites</span>
                        <span className="text-xs">{creator.indexed} posts</span>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
