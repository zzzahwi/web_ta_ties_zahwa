"use client"

import type React from "react"
import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"

export default function LoginPage() {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [showDeletedMessage, setShowDeletedMessage] = useState(false)
  const [error, setError] = useState("")
  const router = useRouter()
  const searchParams = useSearchParams()

  useEffect(() => {
    if (searchParams.get("deleted") === "true") {
      setShowDeletedMessage(true)
    }
  }, [searchParams])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setError("")

    if (!email || !password) {
      setError("Harap isi semua field dengan lengkap dan benar")
      return
    }

    const users = JSON.parse(localStorage.getItem("users") || "[]")
    const user = users.find((u: any) => u.email === email && u.password === password)

    if (!user) {
      setError("Email atau password salah")
      return
    }

    localStorage.setItem("currentUser", JSON.stringify(user))
    router.push("/home")
  }

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="bg-red-700 text-white p-4 rounded-t-lg">
          <h1 className="text-lg font-bold">Inhealth Auth</h1>
        </div>

        <Card className="rounded-t-none">
          {showDeletedMessage && (
            <Alert className="m-4 mb-0 bg-green-100 border-green-400 text-green-700">
              <AlertDescription>Akun dihapus.</AlertDescription>
            </Alert>
          )}

          <CardHeader>
            <CardTitle className="text-2xl font-bold text-center">Login</CardTitle>
          </CardHeader>
          <CardContent>
            {error && (
              <Alert className="mb-4 bg-red-100 border-red-400 text-red-700">
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder=""
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <Input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder=""
                />
              </div>
              <Button type="submit" className="w-full bg-blue-600 hover:bg-blue-700">
                Login
              </Button>
            </form>
            <div className="mt-4 text-center text-sm">
              <Link href="/register" className="text-blue-600 hover:underline">
                Sign Up
              </Link>
              {" · "}
              <Link href="/forgot-password" className="text-blue-600 hover:underline">
                Forgot Password
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
