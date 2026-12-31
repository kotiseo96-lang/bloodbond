import { useCallback, useEffect, useState } from "react"
import { supabase } from "@/integrations/supabase/client"

export interface AppNotification {
  id: string
  title: string
  body: string
  link: string
  read_at: string | null
  created_at: string
}

const REFRESH_MS = 30_000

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
  }, [userId])

  useEffect(() => {
    refresh()
    const refreshIfVisible = () => {
      if (document.visibilityState === "visible") refresh()
    }
    const timer = setInterval(refreshIfVisible, REFRESH_MS)
    document.addEventListener("visibilitychange", refreshIfVisible)
    return () => {
      clearInterval(timer)
      document.removeEventListener("visibilitychange", refreshIfVisible)
    }
  }, [refresh])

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
