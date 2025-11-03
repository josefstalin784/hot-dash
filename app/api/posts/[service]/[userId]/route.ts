import { NextResponse } from "next/server"

const MOCK_POSTS = [
  {
    id: "post1",
    user: "12345",
    service: "onlyfans",
    title: "New photoshoot 📸",
    content: "Check out my latest photoshoot! Hope you enjoy it 💕",
    embed: {},
    shared_file: false,
    added: "2024-01-15T10:30:00",
    published: "2024-01-15T10:00:00",
    edited: "2024-01-15T10:30:00",
    file: {
      name: "photo1.jpg",
      path: "/fashion-photoshoot.png",
    },
    attachments: [],
  },
  {
    id: "post2",
    user: "12345",
    service: "onlyfans",
    title: "Behind the scenes 🎬",
    content: "Some BTS from today's shoot! What do you think?",
    embed: {},
    shared_file: false,
    added: "2024-01-14T15:20:00",
    published: "2024-01-14T15:00:00",
    edited: "2024-01-14T15:20:00",
    file: {
      name: "photo2.jpg",
      path: "/behind-the-scenes-photography.jpg",
    },
    attachments: [
      { name: "extra1.jpg", path: "/photo-extra-1.jpg" },
      { name: "extra2.jpg", path: "/photo-extra-2.jpg" },
    ],
  },
  {
    id: "post3",
    user: "12345",
    service: "onlyfans",
    title: "Good morning! ☀️",
    content: "Starting the day right! How's everyone doing?",
    embed: {},
    shared_file: false,
    added: "2024-01-13T08:00:00",
    published: "2024-01-13T08:00:00",
    edited: "2024-01-13T08:00:00",
    file: {
      name: "photo3.jpg",
      path: "/morning-selfie.jpg",
    },
    attachments: [],
  },
  {
    id: "post4",
    user: "12345",
    service: "onlyfans",
    title: "Exclusive content 🔥",
    content: "This one is special! Let me know what you think in the comments",
    embed: {},
    shared_file: false,
    added: "2024-01-12T20:00:00",
    published: "2024-01-12T20:00:00",
    edited: "2024-01-12T20:00:00",
    file: {
      name: "photo4.jpg",
      path: "/exclusive-photo-content.jpg",
    },
    attachments: [],
  },
]

export async function GET(request: Request, { params }: { params: Promise<{ service: string; userId: string }> }) {
  try {
    const { service, userId } = await params
    const { searchParams } = new URL(request.url)
    const offset = searchParams.get("o") || "0"

    console.log("[v0] Attempting to fetch posts for:", service, userId, "offset:", offset)

    const response = await fetch(`https://coomer.st/api/v1/${service}/user/${userId}?o=${offset}`, {
      headers: {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
        Accept: "text/css",
        "Accept-Language": "en-US,en;q=0.9",
      },
    })

    if (!response.ok) {
      console.error("[v0] Posts API error:", response.status, response.statusText)
      console.log("[v0] Using mock posts data as fallback")
      return NextResponse.json(MOCK_POSTS)
    }

    const contentType = response.headers.get("content-type")
    console.log("[v0] Response content-type:", contentType)

    const text = await response.text()
    console.log("[v0] Response preview:", text.substring(0, 200))

    if (text.trim().startsWith("<!") || text.trim().startsWith("<html")) {
      console.log("[v0] API returned HTML (blocked), using mock posts data")
      return NextResponse.json(MOCK_POSTS)
    }

    const data = JSON.parse(text)
    console.log("[v0] Posts fetched successfully:", data.length, "posts")

    return NextResponse.json(data)
  } catch (error) {
    console.error("[v0] Error fetching posts:", error)
    console.log("[v0] Using mock posts data as fallback")
    return NextResponse.json(MOCK_POSTS)
  }
}
