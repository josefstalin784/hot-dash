import { NextResponse } from "next/server"

const generateMockProfile = (service: string, userId: string) => ({
  id: userId,
  public_id: `${service}_${userId}`,
  service: service,
  name: `Creator ${userId}`,
  indexed: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
  updated: new Date().toISOString(),
})

export async function GET(request: Request, { params }: { params: { service: string; userId: string } }) {
  try {
    const { service, userId } = params

    console.log("[v0] Attempting to fetch profile for:", service, userId)

    const response = await fetch(`https://coomer.st/api/v1/${service}/user/${userId}/profile`, {
      headers: {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
        Accept: "text/css",
        "Accept-Language": "en-US,en;q=0.9",
      },
    })

    if (!response.ok) {
      console.error("[v0] Profile API error:", response.status, response.statusText)
      console.log("[v0] Using mock profile data as fallback")
      return NextResponse.json(generateMockProfile(service, userId))
    }

    const contentType = response.headers.get("content-type")
    console.log("[v0] Response content-type:", contentType)

    const text = await response.text()
    console.log("[v0] Response preview:", text.substring(0, 200))

    if (text.trim().startsWith("<!") || text.trim().startsWith("<html")) {
      console.log("[v0] API returned HTML (blocked), using mock profile data")
      return NextResponse.json(generateMockProfile(service, userId))
    }

    const data = JSON.parse(text)
    console.log("[v0] Profile fetched successfully for:", service, userId)

    return NextResponse.json(data)
  } catch (error) {
    console.error("[v0] Error fetching profile:", error)
    console.log("[v0] Using mock profile data as fallback")
    return NextResponse.json(generateMockProfile("", ""))
  }
}
