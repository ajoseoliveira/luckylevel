"use client"

import { useState, useEffect } from "react"
import { usePathname, useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Switch } from "@/components/ui/switch"
import {
  LayoutDashboard,
  Briefcase,
  MessageSquare,
  Phone,
  HelpCircle,
  LogOut,
  ChevronDown,
  Rss,
  FileText,
  Handshake,
  Crown,
  Bell,
  Wallet,
  CreditCard,
  ShieldCheck,
  GitCompareArrows,
  History,
  Settings,
  Menu,
  X,
} from "lucide-react"
import { cn } from "@/lib/utils"

interface SidebarProps {
  className?: string
}

export function Sidebar({ className }: SidebarProps) {
  const pathname = usePathname()
  const router = useRouter()
  const [darkMode, setDarkMode] = useState(false)
  const [jobsExpanded, setJobsExpanded] = useState(false)
  const [financeExpanded, setFinanceExpanded] = useState(false)
  const [isPremium, setIsPremium] = useState(false)
  const [unreadNotifications, setUnreadNotifications] = useState(0)
  const [isCollapsed, setIsCollapsed] = useState(false)
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)

  useEffect(() => {
    const checkPremiumStatus = async () => {
      try {
        setIsPremium(true)
      } catch (error) {
        setIsPremium(false)
      }
    }
    checkPremiumStatus()

    const fetchNotificationCount = async () => {
      try {
        setUnreadNotifications(3)
      } catch (error) {
        setUnreadNotifications(0)
      }
    }
    fetchNotificationCount()

    const handleRouteChange = () => {
      setIsMobileMenuOpen(false)
    }

    handleRouteChange()
  }, [pathname])

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const sidebar = document.getElementById("mobile-sidebar")
      const menuButton = document.getElementById("mobile-menu-button")

      if (
        isMobileMenuOpen &&
        sidebar &&
        !sidebar.contains(event.target as Node) &&
        menuButton &&
        !menuButton.contains(event.target as Node)
      ) {
        setIsMobileMenuOpen(false)
      }
    }

    if (isMobileMenuOpen) {
      document.addEventListener("mousedown", handleClickOutside)
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside)
    }
  }, [isMobileMenuOpen])

  const navigation = isPremium
    ? [
        {
          name: "Feed",
          href: "/feed",
          icon: Rss,
          current: pathname === "/feed",
          premium: true,
        },
        {
          name: "Dashboard",
          href: "/dashboard",
          icon: LayoutDashboard,
          current: pathname === "/dashboard",
        },
        {
          name: "Finance",
          href: "#",
          icon: Wallet,
          current: pathname.startsWith("/finance"),
          expandable: true,
          expanded: financeExpanded,
          onClick: () => setFinanceExpanded(!financeExpanded),
          premium: true,
          children: [
            {
              name: "Wallet Connect (EVM)",
              href: "/finance/wallet",
              icon: Wallet,
              current: pathname === "/finance/wallet",
            },
            {
              name: "Comprar (On-Ramp)",
              href: "/finance/buy",
              icon: CreditCard,
              current: pathname === "/finance/buy",
            },
            {
              name: "Vender (Off-Ramp)",
              href: "/finance/sell",
              icon: CreditCard,
              current: pathname === "/finance/sell",
            },
            {
              name: "KYC & Limites",
              href: "/finance/kyc",
              icon: ShieldCheck,
              current: pathname === "/finance/kyc",
            },
            {
              name: "Depositar em Escrow",
              href: "/finance/escrow",
              icon: GitCompareArrows,
              current: pathname === "/finance/escrow",
            },
            {
              name: "Transações",
              href: "/finance/history",
              icon: History,
              current: pathname === "/finance/history",
            },
            {
              name: "Configurações",
              href: "/finance/settings",
              icon: Settings,
              current: pathname === "/finance/settings",
            },
          ],
        },
        {
          name: "Job",
          href: "#",
          icon: Briefcase,
          current: pathname.startsWith("/job") || pathname === "/applications" || pathname === "/dashboard/proposals",
          expandable: true,
          expanded: jobsExpanded,
          onClick: () => setJobsExpanded(!jobsExpanded),
          premium: true,
          children: [
            {
              name: "Browse Jobs",
              href: "/jobs",
              icon: Briefcase,
              current: pathname === "/jobs",
            },
            {
              name: "Applications",
              href: "/applications", // Fixed link to point to working dashboard version
              icon: FileText,
              current: pathname === "/applications",
            },
            {
              name: "Proposals",
              href: "/dashboard/proposals", // Fixed link to point to working dashboard version
              icon: Handshake,
              current: pathname === "/proposals" || pathname === "/dashboard/proposals",
            },
          ],
        },
        {
          name: "Messages",
          href: "/messages",
          icon: MessageSquare,
          current: pathname === "/messages",
          badge: 84,
        },
        {
          name: "Call",
          href: "/calls",
          icon: Phone,
          current: pathname === "/calls",
        },
      ]
    : [
        {
          name: "Dashboard",
          href: "/dashboard",
          icon: LayoutDashboard,
          current: pathname === "/dashboard",
        },
        {
          name: "Feed",
          href: "/feed",
          icon: Rss,
          current: pathname === "/feed",
          premium: true,
          requiresUpgrade: true,
        },
        {
          name: "Job",
          href: "/jobs",
          icon: Briefcase,
          current: pathname === "/jobs",
        },
        {
          name: "Messages",
          href: "/messages",
          icon: MessageSquare,
          current: pathname === "/messages",
          badge: 84,
        },
        {
          name: "Call",
          href: "/calls",
          icon: Phone,
          current: pathname === "/calls",
        },
      ]

  const bottomNavigation = [
    {
      name: "Notifications",
      href: "#",
      icon: Bell,
      current: false,
      badge: unreadNotifications > 0 ? unreadNotifications : undefined,
      onClick: () => {
        console.log("Open notification center")
      },
    },
    {
      name: "Help Center",
      href: "/help",
      icon: HelpCircle,
      current: pathname === "/help",
    },
    {
      name: "Logout",
      href: "/auth/login",
      icon: LogOut,
      current: false,
    },
  ]

  const handleLogout = () => {
    if (confirm("Are you sure you want to logout?")) {
      router.push("/auth/login")
    }
  }

  const handleNavigation = (href: string) => {
    if (href !== "#") {
      router.push(href)
    }
    setIsMobileMenuOpen(false)
  }

  const MobileMenuButton = () => (
    <Button
      id="mobile-menu-button"
      variant="ghost"
      size="sm"
      onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
      className="md:hidden fixed top-4 left-4 z-50 h-10 w-10 p-0 bg-white border border-gray-200 shadow-sm hover:bg-gray-50"
    >
      {isMobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
    </Button>
  )

  return (
    <>
      <MobileMenuButton />

      {isMobileMenuOpen && <div className="fixed inset-0 bg-black bg-opacity-50 z-40 md:hidden" />}

      <div
        id="mobile-sidebar"
        className={cn(
          "bg-white border-r border-gray-200 flex flex-col transition-all duration-300 ease-in-out",
          "fixed md:relative z-50 md:z-auto h-full",
          "md:translate-x-0",
          isMobileMenuOpen ? "translate-x-0" : "-translate-x-full",
          isCollapsed ? "md:w-16 w-64" : "w-64",
          className,
        )}
      >
        <div className="p-4 md:p-6 border-b border-gray-200 relative">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="hidden md:block absolute top-4 right-2 h-8 w-8 p-0 hover:bg-gray-100"
          >
            {isCollapsed ? <Menu className="h-4 w-4" /> : <X className="h-4 w-4" />}
          </Button>

          <div
            className={cn(
              "flex items-center transition-all duration-300",
              isCollapsed ? "md:justify-center justify-start" : "space-x-3",
            )}
          >
            <img
              src="https://hebbkx1anhila5yf.public.blob.vercel-storage.com/Logo_Lucky-r651dbXJVS7qFvLMbplYlilKWKZymL.png"
              alt="Lucky Level Logo"
              className="w-8 h-8 object-contain flex-shrink-0"
            />
            {(!isCollapsed || window.innerWidth < 768) && (
              <>
                <h1 className="text-lg md:text-xl font-bold text-gray-900">Lucky Level</h1>
                {isPremium && (
                  <Badge
                    variant="secondary"
                    className="bg-gradient-to-r from-yellow-400 to-orange-500 text-white text-xs"
                  >
                    <Crown className="w-3 h-3 mr-1" />
                    Premium
                  </Badge>
                )}
              </>
            )}
          </div>
        </div>

        <nav className="flex-1 px-3 md:px-4 py-4 md:py-6 space-y-1 md:space-y-2 overflow-y-auto">
          {navigation.map((item) => {
            const Icon = item.icon

            if (item.expandable) {
              return (
                <div key={item.name}>
                  <Button
                    variant="ghost"
                    onClick={item.onClick}
                    className={cn(
                      "w-full font-normal transition-all duration-200 text-sm md:text-base h-10 md:h-auto",
                      isCollapsed ? "md:justify-center md:px-0 justify-start" : "justify-start text-left",
                      item.current
                        ? "bg-blue-50 text-blue-700 hover:bg-blue-50"
                        : "text-gray-600 hover:text-gray-900 hover:bg-gray-50",
                    )}
                    title={isCollapsed ? item.name : undefined}
                  >
                    <Icon className={cn("h-4 w-4", (!isCollapsed || window.innerWidth < 768) && "mr-3")} />
                    {(!isCollapsed || window.innerWidth < 768) && (
                      <>
                        {item.name}
                        {item.premium && <Crown className="ml-2 h-3 w-3 text-yellow-500" />}
                        <ChevronDown
                          className={cn("ml-auto h-4 w-4 transition-transform", item.expanded ? "rotate-180" : "")}
                        />
                      </>
                    )}
                  </Button>
                  {item.expanded && item.children && (!isCollapsed || window.innerWidth < 768) && (
                    <div className="ml-4 md:ml-6 mt-2 space-y-1">
                      {item.children.map((child) => {
                        const ChildIcon = child.icon
                        return (
                          <Button
                            key={child.name}
                            variant="ghost"
                            size="sm"
                            onClick={() => handleNavigation(child.href)}
                            className={cn(
                              "w-full justify-start text-left font-normal text-xs md:text-sm h-8 md:h-auto",
                              child.current
                                ? "bg-blue-50 text-blue-700 hover:bg-blue-50"
                                : "text-gray-500 hover:text-gray-700 hover:bg-gray-50",
                            )}
                          >
                            <ChildIcon className="mr-2 md:mr-3 h-3 w-3" />
                            {child.name}
                          </Button>
                        )
                      })}
                    </div>
                  )}
                </div>
              )
            }

            return (
              <Button
                key={item.name}
                variant="ghost"
                onClick={() => handleNavigation(item.href)}
                className={cn(
                  "w-full font-normal transition-all duration-200 text-sm md:text-base h-10 md:h-auto",
                  isCollapsed ? "md:justify-center md:px-0 justify-start" : "justify-start text-left",
                  item.current
                    ? "bg-blue-50 text-blue-700 hover:bg-blue-50"
                    : "text-gray-600 hover:text-gray-900 hover:bg-gray-50",
                )}
                title={isCollapsed ? item.name : undefined}
              >
                <Icon className={cn("h-4 w-4", (!isCollapsed || window.innerWidth < 768) && "mr-3")} />
                {(!isCollapsed || window.innerWidth < 768) && (
                  <>
                    {item.name}
                    {item.premium && !isPremium && <Crown className="ml-auto h-3 w-3 text-yellow-500" />}
                    {item.badge && (
                      <Badge variant="secondary" className="ml-auto text-xs">
                        {item.badge}
                      </Badge>
                    )}
                  </>
                )}
              </Button>
            )
          })}
        </nav>

        {(!isCollapsed || window.innerWidth < 768) && (
          <div className="px-3 md:px-4 py-2">
            <div className="flex items-center justify-between">
              <span className="text-xs md:text-sm text-gray-600">Dark Mode</span>
              <Switch checked={darkMode} onCheckedChange={setDarkMode} />
            </div>
          </div>
        )}

        <div className="px-3 md:px-4 py-3 md:py-4 border-t border-gray-200 space-y-1 md:space-y-2">
          {bottomNavigation.map((item) => {
            const Icon = item.icon

            if (item.name === "Logout") {
              return (
                <Button
                  key={item.name}
                  variant="ghost"
                  onClick={handleLogout}
                  className={cn(
                    "w-full font-normal transition-all duration-200 text-sm md:text-base h-10 md:h-auto",
                    isCollapsed ? "md:justify-center md:px-0 justify-start" : "justify-start text-left",
                    "text-gray-600 hover:text-gray-900 hover:bg-gray-50",
                  )}
                  title={isCollapsed ? item.name : undefined}
                >
                  <Icon className={cn("h-4 w-4", (!isCollapsed || window.innerWidth < 768) && "mr-3")} />
                  {(!isCollapsed || window.innerWidth < 768) && item.name}
                </Button>
              )
            }

            if (item.name === "Notifications") {
              return (
                <Button
                  key={item.name}
                  variant="ghost"
                  onClick={item.onClick}
                  className={cn(
                    "w-full font-normal transition-all duration-200 relative text-sm md:text-base h-10 md:h-auto",
                    isCollapsed ? "md:justify-center md:px-0 justify-start" : "justify-start text-left",
                    "text-gray-600 hover:text-gray-900 hover:bg-gray-50",
                  )}
                  title={isCollapsed ? item.name : undefined}
                >
                  <Icon className={cn("h-4 w-4", (!isCollapsed || window.innerWidth < 768) && "mr-3")} />
                  {(!isCollapsed || window.innerWidth < 768) && item.name}
                  {item.badge && (
                    <Badge
                      variant="destructive"
                      className={cn(
                        isCollapsed && window.innerWidth >= 768
                          ? "absolute -top-1 -right-1 h-2 w-2 p-0"
                          : "ml-auto text-xs",
                      )}
                    >
                      {(!isCollapsed || window.innerWidth < 768) && item.badge}
                    </Badge>
                  )}
                </Button>
              )
            }

            return (
              <Button
                key={item.name}
                variant="ghost"
                onClick={() => handleNavigation(item.href)}
                className={cn(
                  "w-full font-normal transition-all duration-200 text-sm md:text-base h-10 md:h-auto",
                  isCollapsed ? "md:justify-center md:px-0 justify-start" : "justify-start text-left",
                  item.current
                    ? "bg-blue-50 text-blue-700 hover:bg-blue-50"
                    : "text-gray-600 hover:text-gray-900 hover:bg-gray-50",
                )}
                title={isCollapsed ? item.name : undefined}
              >
                <Icon className={cn("h-4 w-4", (!isCollapsed || window.innerWidth < 768) && "mr-3")} />
                {(!isCollapsed || window.innerWidth < 768) && item.name}
              </Button>
            )
          })}
        </div>
      </div>
    </>
  )
}
