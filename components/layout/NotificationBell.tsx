"use client"

import { useState } from "react"
import { Bell } from "lucide-react"
import { formatDistanceToNow } from "date-fns"
import { useNavigate } from "@/lib/next-router-compat"
import { Button } from "@/components/ui/button"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import type { useNotifications, AppNotification } from "@/hooks/useNotifications"
import { cn } from "@/lib/utils"

type NotificationBellProps = ReturnType<typeof useNotifications>

export default function NotificationBell({ notifications, unreadCount, hasError, markRead }: NotificationBellProps) {
  const [open, setOpen] = useState(false)
  const navigate = useNavigate()

  const openNotification = (item: AppNotification) => {
    setOpen(false)
    if (!item.read_at) markRead(item.id)
    navigate(item.link)
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="relative"
          aria-label={unreadCount ? `Notifications, ${unreadCount} unread` : "Notifications"}
        >
          <Bell className="h-5 w-5" />
          {unreadCount > 0 && (
            <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1 text-xs font-semibold text-primary-foreground">
              {unreadCount > 99 ? "99+" : unreadCount}
            </span>
          )}
        </Button>
      </PopoverTrigger>

      <PopoverContent align="end" className="w-[min(22rem,calc(100vw-2rem))] p-0">
        <div className="flex h-12 items-center justify-between border-b px-4">
          <p className="font-semibold">Notifications</p>
          {unreadCount > 0 && (
            <button className="text-sm text-primary hover:underline" onClick={() => markRead()}>
              Mark all as read
            </button>
          )}
        </div>

        {hasError ? (
          <p className="p-6 text-center text-sm text-muted-foreground">Notifications could not be loaded.</p>
        ) : notifications.length === 0 ? (
          <p className="p-6 text-center text-sm text-muted-foreground">No notifications yet</p>
        ) : (
          <ul className="max-h-[60vh] divide-y overflow-y-auto">
            {notifications.map((item) => (
              <li key={item.id}>
                <button
                  onClick={() => openNotification(item)}
                  className={cn("w-full px-4 py-3 text-left hover:bg-muted", !item.read_at && "bg-primary/5")}
                >
                  <p className={cn("text-sm", !item.read_at && "font-semibold")}>{item.title}</p>
                  {item.body && <p className="break-words text-sm text-muted-foreground">{item.body}</p>}
                  <p className="mt-1 text-xs text-muted-foreground">
                    {formatDistanceToNow(new Date(item.created_at), { addSuffix: true })}
                  </p>
                </button>
              </li>
            ))}
          </ul>
        )}
      </PopoverContent>
    </Popover>
  )
}
