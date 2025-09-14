"use client"

import type React from "react"
import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import Link from "next/link"
import { useRouter } from "next/navigation"

export default function AccountPage() {
  const [formData, setFormData] = useState({
    name: "",
    username: "",
    email: "",
    password: "",
  })
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState("")
  const [success, setSuccess] = useState("")
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)
  const router = useRouter()

  useEffect(() => {
    const currentUser = localStorage.getItem("currentUser")
    if (!currentUser) {
      router.push("/")
      return
    }

    const user = JSON.parse(currentUser)
    setFormData({
      name: user.name,
      username: user.username,
      email: user.email,
      password: "",
    })
  }, [router])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setSuccess("")

    const users = JSON.parse(localStorage.getItem("users") || "[]")
    const currentUser = JSON.parse(localStorage.getItem("currentUser") || "{}")
    const userIndex = users.findIndex((u: any) => u.email === currentUser.email)

    if (userIndex !== -1) {
      const updatedUser = {
        ...users[userIndex],
        name: formData.name,
        username: formData.username,
        ...(formData.password && { password: formData.password }),
      }

      users[userIndex] = updatedUser
      localStorage.setItem("users", JSON.stringify(users))
      localStorage.setItem("currentUser", JSON.stringify(updatedUser))
      setSuccess("Profile berhasil diupdate!")
    }
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }))
  }

  const handleDeleteAccount = () => {
    setShowDeleteConfirm(true)
  }

  const confirmDelete = () => {
    const users = JSON.parse(localStorage.getItem("users") || "[]")
    const currentUser = JSON.parse(localStorage.getItem("currentUser") || "{}")
    const filteredUsers = users.filter((u: any) => u.email !== currentUser.email)

    localStorage.setItem("users", JSON.stringify(filteredUsers))
    localStorage.removeItem("currentUser")
    router.push("/?deleted=true")
  }

  const handleLogout = () => {
    localStorage.removeItem("currentUser")
    router.push("/")
  }

  return (
    <div className="min-h-screen" style={{ background: "#f4f5f7" }}>
      <nav className="sticky top-0 z-50 px-4 py-3" style={{ background: "#c62828", color: "white" }}>
        <div className="flex items-center justify-between">
          <h1 className="text-xl font-bold tracking-wide">Inhealth Auth</h1>
          <div className="flex gap-2">
            <Link href="/dashboard">
              <Button
                variant="outline"
                size="sm"
                className="text-white border-white hover:bg-white hover:text-red-800 bg-transparent"
              >
                🏠 Dashboard
              </Button>
            </Link>
            <Button size="sm" className="bg-yellow-500 text-black hover:bg-yellow-400 font-bold" onClick={handleLogout}>
              📕 Log Out
            </Button>
            <Button variant="destructive" size="sm" onClick={handleDeleteAccount}>
              🗑️ Delete Account
            </Button>
          </div>
        </div>
      </nav>

      <div className="container mx-auto p-6">
        <div className="flex justify-center">
          <Card className="w-full max-w-2xl rounded-xl shadow-lg">
            <CardHeader>
              <CardTitle className="text-3xl text-center">Update Profile</CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              {error && (
                <Alert className="mb-4 bg-red-100 border-red-400 text-red-700">
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}

              {success && (
                <Alert className="mb-4 bg-green-100 border-green-400 text-green-700">
                  <AlertDescription>{success}</AlertDescription>
                </Alert>
              )}

              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="name">Your name</Label>
                  <Input
                    id="name"
                    name="name"
                    type="text"
                    value={formData.name}
                    onChange={handleChange}
                    placeholder=""
                    required
                  />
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
                    required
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
                    disabled
                    className="bg-gray-100"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="password">Password (kosongkan jika tidak ingin mengubah)</Label>
                  <div className="flex">
                    <Input
                      id="password"
                      name="password"
                      type={showPassword ? "text" : "password"}
                      value={formData.password}
                      onChange={handleChange}
                      placeholder="Enter new password"
                      className="rounded-r-none"
                    />
                    <Button
                      type="button"
                      variant="outline"
                      className="rounded-l-none border-l-0 bg-transparent"
                      onClick={() => setShowPassword(!showPassword)}
                    >
                      👁
                    </Button>
                  </div>
                </div>

                <Button type="submit" className="w-full bg-blue-600 hover:bg-blue-700">
                  Update
                </Button>
              </form>

              <div className="text-center mt-4">
                <Link href="/dashboard" className="text-blue-600 hover:underline">
                  Kembali ke Dashboard
                </Link>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-lg shadow-lg max-w-sm w-full mx-4">
            <h3 className="text-lg font-semibold mb-4">Hapus akun?</h3>
            <div className="flex gap-3 justify-end">
              <Button
                variant="outline"
                onClick={() => setShowDeleteConfirm(false)}
                className="bg-amber-100 text-amber-800 border-amber-300 hover:bg-amber-200"
              >
                Cancel
              </Button>
              <Button
                variant="destructive"
                onClick={confirmDelete}
                className="bg-amber-600 text-white hover:bg-amber-700"
              >
                OK
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
