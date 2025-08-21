"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { RefreshCw, Play, AlertCircle, CheckCircle, Clock } from "lucide-react"
import { toast } from "@/hooks/use-toast"

interface SyncStatus {
  source: string
  lastSync: string
  status: "success" | "error" | "running"
  jobsImported: number
  errors?: string[]
}

export default function ExternalJobsAdmin() {
  const [isLoading, setIsLoading] = useState(false)
  const [syncStatus, setSyncStatus] = useState<SyncStatus[]>([
    {
      source: "Greenhouse",
      lastSync: "2024-01-15 14:30:00",
      status: "success",
      jobsImported: 45,
    },
    {
      source: "Lever",
      lastSync: "2024-01-15 14:25:00",
      status: "success",
      jobsImported: 32,
    },
  ])

  const handleManualSync = async (source?: string) => {
    setIsLoading(true)
    try {
      const response = await fetch("/api/admin/sync-external-jobs", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-cron-secret": process.env.NEXT_PUBLIC_CRON_SECRET || "",
        },
        body: JSON.stringify({ source }),
      })

      if (!response.ok) throw new Error("Sync failed")

      const result = await response.json()
      toast({
        title: "Sincronização iniciada",
        description: `Importando vagas de ${source || "todas as fontes"}...`,
      })

      // Update status
      setSyncStatus((prev) =>
        prev.map((item) => (!source || item.source === source ? { ...item, status: "running" as const } : item)),
      )
    } catch (error) {
      toast({
        title: "Erro na sincronização",
        description: "Falha ao iniciar importação de vagas",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "success":
        return <CheckCircle className="h-4 w-4 text-green-500" />
      case "error":
        return <AlertCircle className="h-4 w-4 text-red-500" />
      case "running":
        return <Clock className="h-4 w-4 text-blue-500 animate-spin" />
      default:
        return <Clock className="h-4 w-4 text-gray-500" />
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "success":
        return "bg-green-100 text-green-800"
      case "error":
        return "bg-red-100 text-red-800"
      case "running":
        return "bg-blue-100 text-blue-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Gestão de Vagas Externas</h1>
          <p className="text-muted-foreground">
            Monitore e sincronize vagas de plataformas externas (Greenhouse, Lever)
          </p>
        </div>
        <Button onClick={() => handleManualSync()} disabled={isLoading} className="gap-2">
          <RefreshCw className={`h-4 w-4 ${isLoading ? "animate-spin" : ""}`} />
          Sincronizar Todas
        </Button>
      </div>

      <Tabs defaultValue="overview" className="space-y-4">
        <TabsList>
          <TabsTrigger value="overview">Visão Geral</TabsTrigger>
          <TabsTrigger value="greenhouse">Greenhouse</TabsTrigger>
          <TabsTrigger value="lever">Lever</TabsTrigger>
          <TabsTrigger value="settings">Configurações</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total de Vagas</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">1,234</div>
                <p className="text-xs text-muted-foreground">+12% desde ontem</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Vagas Ativas</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">892</div>
                <p className="text-xs text-muted-foreground">72% do total</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Última Sync</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">14:30</div>
                <p className="text-xs text-muted-foreground">Há 2 horas</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Taxa de Sucesso</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">98.5%</div>
                <p className="text-xs text-muted-foreground">Últimas 24h</p>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Status das Fontes</CardTitle>
              <CardDescription>Status atual da sincronização com cada plataforma</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {syncStatus.map((item) => (
                  <div key={item.source} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex items-center gap-3">
                      {getStatusIcon(item.status)}
                      <div>
                        <h3 className="font-medium">{item.source}</h3>
                        <p className="text-sm text-muted-foreground">Última sync: {item.lastSync}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <Badge className={getStatusColor(item.status)}>
                        {item.status === "success" ? "Sucesso" : item.status === "error" ? "Erro" : "Executando"}
                      </Badge>
                      <span className="text-sm text-muted-foreground">{item.jobsImported} vagas</span>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleManualSync(item.source)}
                        disabled={isLoading}
                      >
                        <Play className="h-3 w-3" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="greenhouse" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Configuração Greenhouse</CardTitle>
              <CardDescription>Empresas monitoradas: Riot Games, Roblox, Discord, Naughty Dog, Twitch</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="grid gap-4 md:grid-cols-2">
                  <div>
                    <label className="text-sm font-medium">Empresas Ativas</label>
                    <p className="text-2xl font-bold">15</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium">Vagas Importadas</label>
                    <p className="text-2xl font-bold">567</p>
                  </div>
                </div>
                <Button onClick={() => handleManualSync("Greenhouse")} disabled={isLoading} className="w-full">
                  Sincronizar Greenhouse
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="lever" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Configuração Lever</CardTitle>
              <CardDescription>Empresas monitoradas: Unity, Niantic, Epic Games, Phoenix Labs</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="grid gap-4 md:grid-cols-2">
                  <div>
                    <label className="text-sm font-medium">Empresas Ativas</label>
                    <p className="text-2xl font-bold">11</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium">Vagas Importadas</label>
                    <p className="text-2xl font-bold">425</p>
                  </div>
                </div>
                <Button onClick={() => handleManualSync("Lever")} disabled={isLoading} className="w-full">
                  Sincronizar Lever
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="settings" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Configurações de Sincronização</CardTitle>
              <CardDescription>Configure frequência e parâmetros de importação</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="text-sm font-medium">Frequência de Sincronização</label>
                <select className="w-full mt-1 p-2 border rounded">
                  <option>A cada 2 horas</option>
                  <option>A cada 4 horas</option>
                  <option>A cada 6 horas</option>
                  <option>Diariamente</option>
                </select>
              </div>
              <div>
                <label className="text-sm font-medium">Filtros de Vaga</label>
                <textarea
                  className="w-full mt-1 p-2 border rounded"
                  placeholder="Palavras-chave para filtrar vagas (ex: game, developer, engineer)"
                  rows={3}
                />
              </div>
              <Button className="w-full">Salvar Configurações</Button>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
