import type { ReactNode } from "react"
import "../styles/globals.css"

export const metadata = {
  metadataBase: new URL("https://alive-objects-149027.framer.app"),
  title: {
    default: "Cole Navarro — Photographer & filmmaker in Marfa, Texas",
    template: "%s",
  },
  description: "Editorials, campaigns, portraits and short films by Cole Navarro.",
  icons: {
    icon: "/assets/framerusercontent.com/images/FblAJefeoAvAfesGoqOYI1kcMI.png",
  },
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
