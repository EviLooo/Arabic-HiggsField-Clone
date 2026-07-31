"use client"

import { createContext, useContext } from "react"
import { useAuth, useClerk } from "@clerk/nextjs"
import { RedirectToTasks } from "@clerk/nextjs"

type Session = {
  isLoaded: boolean
  isSignedIn?: boolean
  orgId?: string | null
  openSignIn: () => void
}

const Context = createContext<Session | null>(null)
export function useStudioSession() {
  const session = useContext(Context)
  if (!session) throw new Error("Missing studio session")
  return session
}

export function LocalSession({ children }: { children: React.ReactNode }) {
  return <Context.Provider value={{ isLoaded: true, openSignIn: () => {} }}>{children}</Context.Provider>
}

export function MemberSession({ children }: { children: React.ReactNode }) {
  const { isLoaded, isSignedIn, orgId } = useAuth()
  const clerk = useClerk()
  return (
    <Context.Provider value={{ isLoaded, isSignedIn, orgId, openSignIn: () => clerk.openSignIn() }}>
      {clerk.session?.currentTask && <RedirectToTasks />}
      {children}
    </Context.Provider>
  )
}
