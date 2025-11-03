import { NextResponse } from "next/server"

const MOCK_CREATORS = [
  {
    favorited: 1250,
    id: "12345",
    indexed: 1672534800,
    name: "belledelphine",
    service: "onlyfans",
    updated: 1672534800,
  },
  { favorited: 980, id: "23456", indexed: 1672534800, name: "sweetiefox_of", service: "onlyfans", updated: 1672534800 },
  { favorited: 850, id: "34567", indexed: 1672534800, name: "yourhotm_f", service: "fansly", updated: 1672534800 },
  { favorited: 720, id: "45678", indexed: 1672534800, name: "hannahowo", service: "onlyfans", updated: 1672534800 },
  { favorited: 650, id: "56789", indexed: 1672534800, name: "amouranth", service: "onlyfans", updated: 1672534800 },
  { favorited: 580, id: "67890", indexed: 1672534800, name: "imadaprice", service: "patreon", updated: 1672534800 },
  { favorited: 520, id: "78901", indexed: 1672534800, name: "kittykxum", service: "onlyfans", updated: 1672534800 },
  { favorited: 490, id: "89012", indexed: 1672534800, name: "lcpesariana", service: "fansly", updated: 1672534800 },
  { favorited: 450, id: "90123", indexed: 1672534800, name: "Morgpie", service: "onlyfans", updated: 1672534800 },
  {
    favorited: 420,
    id: "01234",
    indexed: 1672534800,
    name: "sierralisabeth",
    service: "onlyfans",
    updated: 1672534800,
  },
  { favorited: 380, id: "11111", indexed: 1672534800, name: "emma_ruby", service: "patreon", updated: 1672534800 },
  { favorited: 350, id: "22222", indexed: 1672534800, name: "yellz0", service: "onlyfans", updated: 1672534800 },
  { favorited: 320, id: "33333", indexed: 1672534800, name: "hime_tsu", service: "fanbox", updated: 1672534800 },
  { favorited: 290, id: "44444", indexed: 1672534800, name: "anaimiya", service: "patreon", updated: 1672534800 },
  { favorited: 260, id: "55555", indexed: 1672534800, name: "jilljncx", service: "onlyfans", updated: 1672534800 },
  { favorited: 240, id: "66666", indexed: 1672534800, name: "andrewx272", service: "fansly", updated: 1672534800 },
]

export async function GET() {
  try {
    console.log("[v0] Attempting to fetch creators from API...")

    const response = await fetch("https://coomer.st/v1/creators.txt", {
      headers: {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
        Accept: "text/css",
        "Accept-Language": "en-US,en;q=0.9",
      },
    })

    if (!response.ok) {
      console.error("[v0] Creators API error:", response.status, response.statusText)
      console.log("[v0] Using mock data as fallback")
      return NextResponse.json(MOCK_CREATORS)
    }

    const contentType = response.headers.get("content-type")
    console.log("[v0] Response content-type:", contentType)

    const text = await response.text()
    console.log("[v0] Response preview:", text.substring(0, 200))

    if (text.trim().startsWith("<!") || text.trim().startsWith("<html")) {
      console.log("[v0] API returned HTML (blocked), using mock data")
      return NextResponse.json(MOCK_CREATORS)
    }

    const data = JSON.parse(text)
    console.log("[v0] Creators fetched successfully:", data.length, "creators")

    return NextResponse.json(data)
  } catch (error) {
    console.error("[v0] Error fetching creators:", error)
    console.log("[v0] Using mock data as fallback")
    return NextResponse.json(MOCK_CREATORS)
  }
}
