import { NextResponse, type NextRequest } from "next/server"
import { preview } from "@/lib/preview"
import { clerkMiddleware } from "@clerk/nextjs/server"

const MB = 1024 * 1024

/**
 * The largest request body each route takes. Bodies are buffered in memory
 * before a route handler sees them, so the size is settled here, from the
 * declared length, before any of it is read. Keep the upload limit in step
 * with `proxyClientMaxBodySize` in next.config.ts.
 */
const BODY_LIMIT = 1 * MB
const UPLOAD_BODY_LIMIT = 101 * MB

const authenticated = clerkMiddleware(async (auth, request) => {
  // A body with no declared length could be any size.
  if (request.headers.has("transfer-encoding")) {
    return new Response("Length required.", { status: 411 })
  }

  const upload = request.nextUrl.pathname === "/api/uploads"
  const length = Number(request.headers.get("content-length") ?? 0)
  if (!(length <= (upload ? UPLOAD_BODY_LIMIT : BODY_LIMIT))) {
    return new Response("Request body too large.", { status: 413 })
  }

  // Only a signed-in member gets to send the large one.
  if (upload && !(await auth()).userId) {
    return Response.json({ error: "Sign in first." }, { status: 401 })
  }
})

// In local preview the public pages work without any external services.
export default preview
  ? (request: NextRequest) => {
      const path = request.nextUrl.pathname
      if (path.startsWith("/api/")) {
        return Response.json({ error: "Local preview" }, { status: 503 })
      }
      if (/^\/(sign-in|sign-up|session-tasks)(\/|$)/.test(path)) {
        return NextResponse.redirect(new URL("/", request.url))
      }
      return NextResponse.next()
    }
  : authenticated

export const config = {
  matcher: [
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    "/(api|trpc)(.*)",
  ],
}
