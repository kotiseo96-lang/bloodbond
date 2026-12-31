import { useCallback, useEffect, useState } from "react"
import { supabase } from "@/integrations/supabase/client"
import { playBeep, prepareBeep } from "@/lib/beep"

export interface AppNotification {
  id: string
  title: string
  body: string
  link: string
  read_at: string | null
  created_at: string
}

const REFRESH_MS = 30_000

// Remembers the newest notification in this browser, so page changes and other tabs do not beep for it again
function beepIfNew(userId: string, latest: AppNotification[]) {
  const newest = latest[0]?.created_at ?? new Date(0).toISOString()
  const key = `notifications-heard-${userId}`
  try {
    const heard = localStorage.getItem(key)
    if (heard && Date.parse(newest) <= Date.parse(heard)) return
    localStorage.setItem(key, newest)
    if (heard && !latest[0].read_at) playBeep()
  } catch (error) {
    console.error("Error checking for new notifications:", error)
  }
}

/** The latest notifications of the logged in user, checked again every 30 seconds. */
export function useNotifications(userId: string | undefined) {
  const [notifications, setNotifications] = useState<AppNotification[]>([])
  const [unreadCount, setUnreadCount] = useState(0)
  const [hasError, setHasError] = useState(false)

  const refresh = useCallback(async () => {
    if (!userId) return
    const [latest, unread] = await Promise.all([
      (supabase as any)
        .from("notifications")
        .select("id, title, body, link, read_at, created_at")
        .order("created_at", { ascending: false })
        .limit(30),
      (supabase as any).from("notifications").select("id", { count: "exact", head: true }).is("read_at", null),
    ])
    const error = latest.error || unread.error
    setHasError(!!error)
    if (error) {
      console.error("Error fetching notifications:", error)
      return
    }
    setNotifications(latest.data)
    setUnreadCount(unread.count ?? 0)
    beepIfNew(userId, latest.data)
  }, [userId])

  useEffect(() => {
    refresh()
    const refreshIfVisible = () => {
      if (document.visibilityState === "visible") refresh()
    }
    // Also while another tab is open, so the beep is heard there
    const timer = setInterval(refresh, REFRESH_MS)
    document.addEventListener("visibilitychange", refreshIfVisible)
    return () => {
      clearInterval(timer)
      document.removeEventListener("visibilitychange", refreshIfVisible)
    }
  }, [refresh])

  useEffect(() => prepareBeep(), [])

  /** Marks one notification as read, or all of them when no id is given. */
  const markRead = async (id?: string) => {
    const query = (supabase as any)
      .from("notifications")
      .update({ read_at: new Date().toISOString() })
      .is("read_at", null)
    const { error } = await (id ? query.eq("id", id) : query)
    if (error) console.error("Error marking notifications as read:", error)
    await refresh()
  }

  return { notifications, unreadCount, hasError, markRead }
}
