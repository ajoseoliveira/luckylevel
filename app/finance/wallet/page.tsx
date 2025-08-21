"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Wallet, Copy, ExternalLink, CheckCircle, QrCode, Smartphone } from "lucide-react"
import { BackButton } from "@/components/back-button"

interface WalletConnectSession {
  topic: string
  accounts: string[]
  chainId: number
}

export default function WalletConnectPage() {
  const [address, setAddress] = useState<string | null>(null)
  const [isConnected, setIsConnected] = useState(false)
  const [showQRCode, setShowQRCode] = useState(false)
  const [copiedAddress, setCopiedAddress] = useState(false)
  const [qrCodeURI, setQrCodeURI] = useState<string>("")
  const [isConnecting, setIsConnecting] = useState(false)
  const [chainId, setChainId] = useState<number>(1) // Ethereum mainnet
  const [session, setSession] = useState<WalletConnectSession | null>(null)

  const projectId = process.env.NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID || "demo-project-id"

  const generateQRCode = async () => {
    try {
      setShowQRCode(true)
      setIsConnecting(true)

      const { SignClient } = await import("@walletconnect/sign-client")

      const signClient = await SignClient.init({
        projectId,
        metadata: {
          name: "Lucky Level",
          description: "Professional freelance platform",
          url: window.location.origin,
          icons: [`${window.location.origin}/favicon.ico`],
        },
      })

      const { uri, approval } = await signClient.connect({
        requiredNamespaces: {
          eip155: {
            methods: ["eth_sendTransaction", "eth_signTransaction", "eth_sign", "personal_sign", "eth_signTypedData"],
            chains: ["eip155:1", "eip155:137", "eip155:56"], // Ethereum, Polygon, BSC
            events: ["chainChanged", "accountsChanged"],
          },
        },
      })

      if (uri) {
        setQrCodeURI(uri)

        const sessionData = await approval()

        if (sessionData) {
          const accounts = sessionData.namespaces.eip155?.accounts || []
          if (accounts.length > 0) {
            const account = accounts[0].split(":")[2] // Extract address from CAIP-10 format
            const chain = Number.parseInt(accounts[0].split(":")[1]) // Extract chain ID

            setAddress(account)
            setChainId(chain)
            setIsConnected(true)
            setShowQRCode(false)
            setIsConnecting(false)

            const sessionInfo: WalletConnectSession = {
              topic: sessionData.topic,
              accounts: [account],
              chainId: chain,
            }
            setSession(sessionInfo)

            localStorage.setItem("wallet_connected", "true")
            localStorage.setItem("wallet_address", account)
            localStorage.setItem("wallet_chain_id", chain.toString())
            localStorage.setItem("wallet_session", JSON.stringify(sessionInfo))
          }
        }
      }
    } catch (error) {
      console.error("Failed to connect wallet:", error)
      setShowQRCode(false)
      setIsConnecting(false)
      alert("Failed to generate connection. Please try again.")
    }
  }

  const disconnectWallet = async () => {
    try {
      if (session) {
        const { SignClient } = await import("@walletconnect/sign-client")
        const signClient = await SignClient.init({
          projectId,
          metadata: {
            name: "Lucky Level",
            description: "Professional freelance platform",
            url: window.location.origin,
            icons: [`${window.location.origin}/favicon.ico`],
          },
        })

        await signClient.disconnect({
          topic: session.topic,
          reason: {
            code: 6000,
            message: "User disconnected",
          },
        })
      }
    } catch (error) {
      console.error("Error disconnecting:", error)
    }

    setAddress(null)
    setIsConnected(false)
    setShowQRCode(false)
    setQrCodeURI("")
    setSession(null)
    setChainId(1)
    localStorage.removeItem("wallet_connected")
    localStorage.removeItem("wallet_address")
    localStorage.removeItem("wallet_chain_id")
    localStorage.removeItem("wallet_session")
  }

  const copyAddress = async () => {
    if (address) {
      await navigator.clipboard.writeText(address)
      setCopiedAddress(true)
      setTimeout(() => setCopiedAddress(false), 2000)
    }
  }

  const getNetworkName = (chainId: number) => {
    switch (chainId) {
      case 1:
        return "Ethereum"
      case 137:
        return "Polygon"
      case 56:
        return "BSC"
      default:
        return `Chain ${chainId}`
    }
  }

  const getExplorerUrl = (chainId: number, address: string) => {
    switch (chainId) {
      case 1:
        return `https://etherscan.io/address/${address}`
      case 137:
        return `https://polygonscan.com/address/${address}`
      case 56:
        return `https://bscscan.com/address/${address}`
      default:
        return `https://etherscan.io/address/${address}`
    }
  }

  useEffect(() => {
    const connected = localStorage.getItem("wallet_connected")
    const savedAddress = localStorage.getItem("wallet_address")
    const savedChainId = localStorage.getItem("wallet_chain_id")
    const savedSession = localStorage.getItem("wallet_session")

    if (connected && savedAddress && savedChainId && savedSession) {
      setAddress(savedAddress)
      setChainId(Number.parseInt(savedChainId))
      setIsConnected(true)
      setSession(JSON.parse(savedSession))
    }
  }, [])

  return (
    <div className="p-4 md:p-6 max-w-3xl mx-auto">
      <BackButton href="/finance" label="Back to Finance" />

      <div className="mb-6 md:mb-8">
        <div className="flex flex-col sm:flex-row sm:items-center gap-3 mb-2">
          <div className="p-2 bg-blue-100 rounded-lg w-fit">
            <Wallet className="h-5 w-5 md:h-6 md:w-6 text-blue-600" />
          </div>
          <div>
            <h1 className="text-xl md:text-2xl font-bold">Connect Wallet</h1>
            <p className="text-sm md:text-base text-gray-600">Scan QR code with your mobile wallet to connect</p>
          </div>
        </div>
      </div>

      {!isConnected ? (
        <div className="space-y-4 md:space-y-6">
          {!showQRCode ? (
            <>
              <Card className="bg-gradient-to-r from-blue-50 to-cyan-50 border-blue-200">
                <CardHeader className="text-center pb-4 md:pb-6">
                  <div className="mx-auto p-3 bg-blue-100 rounded-full w-fit mb-4">
                    <QrCode className="h-8 w-8 md:h-10 md:w-10 text-blue-600" />
                  </div>
                  <CardTitle className="text-lg md:text-xl">Connect Your Wallet</CardTitle>
                  <CardDescription className="text-sm md:text-base">
                    Click the button below to generate a QR code and scan it with your mobile wallet
                  </CardDescription>
                </CardHeader>
                <CardContent className="text-center">
                  <Button
                    onClick={generateQRCode}
                    className="bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600 text-white px-8 py-3 text-base"
                  >
                    <QrCode className="h-5 w-5 mr-2" />
                    Generate QR Code
                  </Button>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-base md:text-lg flex items-center gap-2">
                    <Smartphone className="h-5 w-5" />
                    How to Connect
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ol className="list-decimal list-inside space-y-3 text-sm md:text-base text-gray-600">
                    <li>Click "Generate QR Code" button above</li>
                    <li>Open your mobile wallet app (MetaMask, Trust Wallet, etc.)</li>
                    <li>Scan the QR code with your wallet's camera</li>
                    <li>Approve the connection in your wallet</li>
                  </ol>
                </CardContent>
              </Card>
            </>
          ) : (
            <Card className="bg-gradient-to-r from-blue-50 to-cyan-50 border-blue-200">
              <CardHeader className="text-center">
                <CardTitle className="text-lg md:text-xl">Scan QR Code</CardTitle>
                <CardDescription>Open your mobile wallet and scan this QR code to connect</CardDescription>
              </CardHeader>
              <CardContent className="text-center">
                <div className="mx-auto mb-6 p-4 bg-white rounded-lg shadow-sm border-2 border-dashed border-blue-300 max-w-xs">
                  {qrCodeURI && (
                    <div className="w-48 h-48 mx-auto">
                      <img
                        src={`https://api.qrserver.com/v1/create-qr-code/?size=192x192&data=${encodeURIComponent(qrCodeURI)}`}
                        alt="WalletConnect QR Code"
                        className="w-full h-full rounded-lg"
                      />
                    </div>
                  )}
                </div>

                <div className="space-y-3">
                  <p className="text-sm text-blue-600 font-medium">
                    {isConnecting ? "Waiting for wallet connection..." : "Scan with your wallet app"}
                  </p>
                  {isConnecting && (
                    <div className="flex justify-center">
                      <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-500"></div>
                    </div>
                  )}
                  <Button onClick={() => setShowQRCode(false)} variant="outline" size="sm" className="mt-4">
                    Cancel
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      ) : (
        <div className="space-y-4 md:space-y-6">
          <Card className="bg-gradient-to-r from-green-50 to-blue-50 border-green-200">
            <CardHeader>
              <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                <div className="p-2 bg-green-100 rounded-lg w-fit">
                  <CheckCircle className="h-4 w-4 md:h-5 md:w-5 text-green-600" />
                </div>
                <div>
                  <CardTitle className="text-base md:text-lg text-green-800">Wallet Connected</CardTitle>
                  <CardDescription className="text-green-600 text-sm">
                    Connected to {getNetworkName(chainId)} network
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base md:text-lg">
                <Wallet className="h-4 w-4 md:h-5 md:w-5" />
                Connected Wallet
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <label className="text-xs md:text-sm font-medium text-gray-600">Wallet Address</label>
                  <div className="flex items-center gap-2 p-3 bg-gray-50 rounded-lg font-mono text-xs md:text-sm mt-1">
                    <span className="flex-1 truncate">{address}</span>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={copyAddress}
                      className="h-6 w-6 md:h-8 md:w-8 p-0 flex-shrink-0"
                    >
                      {copiedAddress ? (
                        <CheckCircle className="h-3 w-3 md:h-4 md:w-4 text-green-500" />
                      ) : (
                        <Copy className="h-3 w-3 md:h-4 md:w-4" />
                      )}
                    </Button>
                  </div>
                </div>

                <div>
                  <label className="text-xs md:text-sm font-medium text-gray-600">Network</label>
                  <div className="p-3 bg-gray-50 rounded-lg text-xs md:text-sm mt-1">
                    {getNetworkName(chainId)} (Chain ID: {chainId})
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-3">
                  <Button
                    variant="outline"
                    size="sm"
                    className="w-full sm:w-auto bg-transparent text-xs md:text-sm"
                    onClick={() => window.open(getExplorerUrl(chainId, address!), "_blank")}
                  >
                    <ExternalLink className="h-3 w-3 md:h-4 md:w-4 mr-2" />
                    View on Explorer
                  </Button>
                  <Button
                    onClick={disconnectWallet}
                    variant="outline"
                    size="sm"
                    className="text-red-600 hover:text-red-700 hover:bg-red-50 bg-transparent w-full sm:w-auto text-xs md:text-sm"
                  >
                    Disconnect Wallet
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  )
}
