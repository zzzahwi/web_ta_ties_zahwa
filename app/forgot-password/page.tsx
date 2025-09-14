"use client"

import type React from "react"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("")
  const [resetLink, setResetLink] = useState("")
  const [error, setError] = useState("")

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setResetLink("")

    const users = JSON.parse(localStorage.getItem("users") || "[]")
    const userExists = users.find((u: any) => u.email === email)

    if (!userExists) {
      setError("Email tidak terdaftar")
      return
    }

    const demoLink = `${window.location.origin}/reset-password?email=${encodeURIComponent(email)}&token=demo-token-${Date.now()}`
    setResetLink(demoLink)
  }

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="bg-red-700 text-white p-4 rounded-t-lg">
          <h1 className="text-lg font-bold">DASHBOARD PESERTA ASURANSI INHEALTH</h1>
        </div>

        <Card className="rounded-t-none">
          <CardHeader>
            <CardTitle className="text-2xl font-bold text-center">Forgot Password</CardTitle>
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
                  required
                />
              </div>
              <Button type="submit" className="w-full bg-blue-600 hover:bg-blue-700">
                Buat Link Reset
              </Button>
            </form>

            {resetLink && (
              <Alert className="mt-4 bg-blue-50 border-blue-200">
                <AlertDescription>
                  <div className="space-y-2">
                    <div className="font-semibold">Demo link:</div>
                    <a href={resetLink} className="text-blue-600 hover:underline break-all text-sm">
                      {resetLink}
                    </a>
                  </div>
                </AlertDescription>
              </Alert>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
