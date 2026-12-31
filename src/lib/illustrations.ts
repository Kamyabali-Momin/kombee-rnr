export const ILLUSTRATIONS = {
  "alert-success": {
    png: "/illustrations/alert-success.png",
    webp: "/illustrations/alert-success.webp",
    alt: "Success confirmation",
  },
  "alert-error": {
    png: "/illustrations/alert-error.png",
    webp: "/illustrations/alert-error.webp",
    alt: "Error alert",
  },
  "alert-warning": {
    png: "/illustrations/alert-warning.png",
    webp: "/illustrations/alert-warning.webp",
    alt: "Warning alert",
  },
  "alert-info": {
    png: "/illustrations/alert-info.png",
    webp: "/illustrations/alert-info.webp",
    alt: "Information notice",
  },
  "alert-delete": {
    png: "/illustrations/alert-delete.png",
    webp: "/illustrations/alert-delete.webp",
    alt: "Delete or remove confirmation",
  },
  "empty-notifications": {
    png: "/illustrations/empty-notifications.png",
    webp: "/illustrations/empty-notifications.webp",
    alt: "No notifications",
  },
  "empty-messages": {
    png: "/illustrations/empty-messages.png",
    webp: "/illustrations/empty-messages.webp",
    alt: "No messages or recognitions",
  },
  "empty-results": {
    png: "/illustrations/empty-results.png",
    webp: "/illustrations/empty-results.webp",
    alt: "No matching results",
  },
  "empty-data": {
    png: "/illustrations/empty-data.png",
    webp: "/illustrations/empty-data.webp",
    alt: "No data available",
  },
  "empty-offline": {
    png: "/illustrations/empty-offline.png",
    webp: "/illustrations/empty-offline.webp",
    alt: "Offline or failed to load",
  },
  "empty-users": {
    png: "/illustrations/empty-users.png",
    webp: "/illustrations/empty-users.webp",
    alt: "No users or team members",
  },
  "empty-rewards": {
    png: "/illustrations/empty-data.png",
    webp: "/illustrations/empty-data.webp",
    alt: "No rewards available",
  },
} as const;

export type IllustrationName = keyof typeof ILLUSTRATIONS;
