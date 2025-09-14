"use client"

import type React from "react"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import Link from "next/link"
import { useRouter } from "next/navigation"

export default function RegisterPage() {
  const [formData, setFormData] = useState({
    name: "",
    username: "",
    email: "",
    password: "",
  })
  const [error, setError] = useState("")
  const router = useRouter()

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setError("")

    if (!formData.name || !formData.username || !formData.email || !formData.password) {
      setError("Harap isi semua field dengan lengkap dan benar")
      return
    }

    if (!formData.email.endsWith("@email.com")) {
      setError("Email harus berakhir dengan @email.com")
      return
    }

    if (formData.password.length < 5) {
      setError("Password minimal 5 karakter")
      return
    }

    const users = JSON.parse(localStorage.getItem("users") || "[]")
    if (users.find((u: any) => u.email === formData.email)) {
      setError("Email sudah terdaftar")
      return
    }

    users.push(formData)
    localStorage.setItem("users", JSON.stringify(users))
    router.push("/")
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }))
  }

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="bg-red-700 text-white p-4 rounded-t-lg">
          <h1 className="text-lg font-bold">Inhealth Auth</h1>
        </div>

        <Card className="rounded-t-none">
          <CardHeader>
            <CardTitle className="text-2xl font-bold text-center">Create Account</CardTitle>
          </CardHeader>
          <CardContent>
            {error && (
              <Alert className="mb-4 bg-red-100 border-red-400 text-red-700">
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">Your name</Label>
                <Input id="name" name="name" type="text" value={formData.name} onChange={handleChange} placeholder="" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="username">Username</Label>
                <Input
                  id="username"
                  name="username"
                  type="text"
                  value={formData.username}
                  onChange={handleChange}
                  placeholder=""
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  name="email"
                  type="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder=""
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <Input
                  id="password"
                  name="password"
                  type="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder=""
                />
              </div>
              <Button type="submit" className="w-full bg-blue-600 hover:bg-blue-700">
                Sign Up
              </Button>
            </form>
            <div className="mt-4 text-center text-sm">
              <Link href="/" className="text-blue-600 hover:underline">
                Sudah punya akun? Login
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
