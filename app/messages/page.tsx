"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Send, Search } from "lucide-react"
import { Sidebar } from "@/components/sidebar"
import { createClient } from "@/lib/supabase/client"

interface Message {
  id: string
  sender_id: string
  sender_name: string
  sender_avatar?: string
  subject: string
  content: string
  created_at: string
  read: boolean
  conversation_id: string
}

export default function MessagesPage() {
  const [messages, setMessages] = useState<Message[]>([])
  const [selectedConversation, setSelectedConversation] = useState<string | null>(null)
  const [conversationMessages, setConversationMessages] = useState<Message[]>([])
  const [newMessage, setNewMessage] = useState("")
  const [searchTerm, setSearchTerm] = useState("")
  const [loading, setLoading] = useState(true)
  const [currentUserId, setCurrentUserId] = useState<string | null>(null)

  useEffect(() => {
    fetchMessages()
  }, [])

  const fetchMessages = async () => {
    try {
      const supabase = createClient()
      const {
        data: { user },
      } = await supabase.auth.getUser()

      if (!user) {
        setLoading(false)
        return
      }

      setCurrentUserId(user.id)

      const { data, error } = await supabase
        .from("messages")
        .select(`
          *,
          sender:users!sender_id (
            full_name,
            avatar_url
          )
        `)
        .or(`sender_id.eq.${user.id},recipient_id.eq.${user.id}`)
        .order("created_at", { ascending: false })

      if (error) throw error

      const formattedMessages =
        data?.map((msg) => ({
          id: msg.id,
          sender_id: msg.sender_id,
          sender_name: msg.sender?.full_name || "Unknown User",
          sender_avatar: msg.sender?.avatar_url,
          subject: msg.subject || "No Subject",
          content: msg.content,
          created_at: msg.created_at,
          read: msg.read || false,
          conversation_id: msg.conversation_id || msg.id,
        })) || []

      setMessages(formattedMessages)
    } catch (error) {
      console.error("Error fetching messages:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleConversationClick = async (conversationId: string) => {
    setSelectedConversation(conversationId)

    try {
      const supabase = createClient()
      const { data, error } = await supabase
        .from("messages")
        .select(`
          *,
          sender:users!sender_id (
            full_name,
            avatar_url
          )
        `)
        .eq("conversation_id", conversationId)
        .order("created_at", { ascending: true })

      if (error) throw error

      const formattedMessages =
        data?.map((msg) => ({
          id: msg.id,
          sender_id: msg.sender_id,
          sender_name: msg.sender?.full_name || "Unknown User",
          sender_avatar: msg.sender?.avatar_url,
          subject: msg.subject || "No Subject",
          content: msg.content,
          created_at: msg.created_at,
          read: msg.read || false,
          conversation_id: msg.conversation_id || msg.id,
        })) || []

      setConversationMessages(formattedMessages)

      // Mark messages as read
      await supabase
        .from("messages")
        .update({ read: true })
        .eq("conversation_id", conversationId)
        .eq("recipient_id", currentUserId)
    } catch (error) {
      console.error("Error fetching conversation:", error)
    }
  }

  const handleSendMessage = async () => {
    if (!newMessage.trim() || !selectedConversation || !currentUserId) return

    try {
      const supabase = createClient()

      // Get recipient from conversation
      const firstMessage = conversationMessages[0]
      const recipientId =
        firstMessage.sender_id === currentUserId
          ? messages.find((m) => m.conversation_id === selectedConversation && m.sender_id !== currentUserId)?.sender_id
          : firstMessage.sender_id

      const { error } = await supabase.from("messages").insert({
        sender_id: currentUserId,
        recipient_id: recipientId,
        conversation_id: selectedConversation,
        content: newMessage,
        subject: "Re: " + (firstMessage.subject || "Message"),
      })

      if (error) throw error

      setNewMessage("")
      // Refresh conversation
      handleConversationClick(selectedConversation)
    } catch (error) {
      console.error("Error sending message:", error)
    }
  }

  const filteredMessages = messages.filter(
    (msg) =>
      msg.sender_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      msg.subject.toLowerCase().includes(searchTerm.toLowerCase()),
  )

  // Group messages by conversation
  const conversations = filteredMessages.reduce(
    (acc, msg) => {
      if (!acc[msg.conversation_id]) {
        acc[msg.conversation_id] = msg
      }
      return acc
    },
    {} as Record<string, Message>,
  )

  const unreadCount = Object.values(conversations).filter((msg) => !msg.read && msg.sender_id !== currentUserId).length

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar />

      <div className="flex-1 flex">
        {/* Messages List */}
        <div className="w-1/3 bg-white border-r border-gray-200">
          <div className="p-4 border-b border-gray-200">
            <div className="flex items-center justify-between mb-4">
              <h1 className="text-xl font-semibold">Messages</h1>
              {unreadCount > 0 && <Badge variant="destructive">{unreadCount}</Badge>}
            </div>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <Input
                placeholder="Search messages..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>

          <div className="overflow-y-auto">
            {loading ? (
              <div className="p-4 space-y-4">{/* Placeholder loading content removed */}</div>
            ) : (
              Object.values(conversations).map((message) => (
                <div
                  key={message.conversation_id}
                  onClick={() => handleConversationClick(message.conversation_id)}
                  className={`p-4 border-b border-gray-100 cursor-pointer hover:bg-gray-50 ${
                    selectedConversation === message.conversation_id ? "bg-blue-50 border-blue-200" : ""
                  }`}
                >
                  <div className="flex items-start space-x-3">
                    <Avatar className="w-10 h-10">
                      <AvatarImage src={message.sender_avatar || "/placeholder.svg"} />
                      <AvatarFallback>
                        {message.sender_name
                          .split(" ")
                          .map((n) => n[0])
                          .join("")}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-1">
                        <p
                          className={`text-sm font-medium ${!message.read && message.sender_id !== currentUserId ? "text-gray-900" : "text-gray-600"}`}
                        >
                          {message.sender_name}
                        </p>
                        <p className="text-xs text-gray-500">{new Date(message.created_at).toLocaleDateString()}</p>
                      </div>
                      <p
                        className={`text-sm mb-1 ${!message.read && message.sender_id !== currentUserId ? "font-medium text-gray-900" : "text-gray-600"}`}
                      >
                        {message.subject}
                      </p>
                      <p className="text-xs text-gray-500 truncate">{message.content}</p>
                      {!message.read && message.sender_id !== currentUserId && (
                        <div className="w-2 h-2 bg-blue-500 rounded-full mt-2"></div>
                      )}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Conversation View */}
        <div className="flex-1 flex flex-col">
          {selectedConversation && conversationMessages.length > 0 ? (
            <>
              <div className="p-4 border-b border-gray-200 bg-white">
                <h2 className="font-semibold text-gray-900">{conversationMessages[0]?.subject}</h2>
                <p className="text-sm text-gray-600">{conversationMessages[0]?.sender_name}</p>
              </div>

              <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {conversationMessages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`flex ${msg.sender_id === currentUserId ? "justify-end" : "justify-start"}`}
                  >
                    <div
                      className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${
                        msg.sender_id === currentUserId ? "bg-blue-500 text-white" : "bg-gray-200 text-gray-900"
                      }`}
                    >
                      <p className="text-sm">{msg.content}</p>
                      <p
                        className={`text-xs mt-1 ${msg.sender_id === currentUserId ? "text-blue-100" : "text-gray-500"}`}
                      >
                        {new Date(msg.created_at).toLocaleString()}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="p-4 border-t border-gray-200 bg-white">
                <div className="flex space-x-2">
                  <Input
                    placeholder="Type your message..."
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    onKeyPress={(e) => e.key === "Enter" && handleSendMessage()}
                    className="flex-1"
                  />
                  <Button onClick={handleSendMessage}>
                    <Send className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center bg-gray-50">
              <div className="text-center">
                <h3 className="text-lg font-medium text-gray-900 mb-2">No conversation selected</h3>
                <p className="text-gray-600">Choose a message from the list to start reading</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
