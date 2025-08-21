"use client"

import { useState } from "react"
import { Input } from "@/components/ui/input"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Search } from "lucide-react"
import { Sidebar } from "@/components/sidebar"
import UnifiedJobsList from "@/components/unified-jobs-list"

export default function JobsPage() {
  const [searchTerm, setSearchTerm] = useState("")

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar />

      <div className="flex-1 p-6">
        <div className="max-w-6xl mx-auto">
          <div className="mb-6">
            <h1 className="text-2xl font-bold text-gray-900 mb-2">Find Your Next Job</h1>
            <p className="text-gray-600">
              Discover opportunities from multiple platforms including Greenhouse and Lever
            </p>
          </div>

          <div className="mb-6">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <Input
                placeholder="Search jobs from all platforms..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>

          <Tabs defaultValue="all" className="w-full">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="all">Todas as Vagas</TabsTrigger>
              <TabsTrigger value="internal">Internas</TabsTrigger>
              <TabsTrigger value="greenhouse">Greenhouse</TabsTrigger>
              <TabsTrigger value="lever">Lever</TabsTrigger>
            </TabsList>

            <TabsContent value="all" className="mt-6">
              <UnifiedJobsList />
            </TabsContent>

            <TabsContent value="internal" className="mt-6">
              <UnifiedJobsList />
            </TabsContent>

            <TabsContent value="greenhouse" className="mt-6">
              <UnifiedJobsList />
            </TabsContent>

            <TabsContent value="lever" className="mt-6">
              <UnifiedJobsList />
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  )
}
