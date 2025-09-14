"use client"

import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"

export default function HomePage() {
  const [userName, setUserName] = useState("")
  const router = useRouter()

  useEffect(() => {
    const currentUser = localStorage.getItem("currentUser")
    if (!currentUser) {
      router.push("/")
      return
    }

    const user = JSON.parse(currentUser)
    setUserName(user.name)
  }, [router])

  const handleLogout = () => {
    localStorage.removeItem("currentUser")
    router.push("/")
  }

  return (
    <div className="min-h-screen" style={{ background: "#f4f5f7" }}>
      <nav className="sticky top-0 z-50 px-4 py-3" style={{ background: "#c62828", color: "white" }}>
        <div className="flex items-center justify-between">
          <h1 className="text-xl font-bold tracking-wide">DASHBOARD PESERTA ASURANSI INHEALTH</h1>
          <div className="flex gap-2">
            <Link href="/account">
              <Button
                variant="outline"
                size="sm"
                className="text-white border-white hover:bg-white hover:text-red-800 bg-transparent"
              >
                <span className="mr-1">👤</span> Account
              </Button>
            </Link>
            <Button size="sm" className="bg-yellow-500 text-black hover:bg-yellow-400 font-bold" onClick={handleLogout}>
              <span className="mr-1">🚪</span> Log Out
            </Button>
          </div>
        </div>
      </nav>

      <div className="container mx-auto p-6">
        <Card className="bg-white rounded shadow-sm max-w-2xl">
          <CardContent className="p-6">
            <h4 className="text-xl mb-4">Halo, {userName} 👋</h4>
            <p className="text-gray-700">
              Selamat datang. Coba buka{" "}
              <Link href="/dashboard" className="text-blue-600 hover:underline font-semibold">
                Dashboard
              </Link>{" "}
              setelah ini.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
