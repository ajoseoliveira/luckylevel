"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { Badge } from "@/components/ui/badge"
import { Search, MessageCircle, Mail, Phone, Book, Users, Settings } from "lucide-react"
import { Sidebar } from "@/components/sidebar"

interface FAQ {
  id: string
  question: string
  answer: string
  category: string
}

export default function HelpPage() {
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedCategory, setSelectedCategory] = useState<string>("all")
  const [contactForm, setContactForm] = useState({
    subject: "",
    message: "",
  })

  const faqs: FAQ[] = [
    {
      id: "1",
      question: "How do I update my profile information?",
      answer:
        'You can update your profile by clicking on your avatar in the top right corner and selecting "Edit Profile". From there, you can modify your personal information, experience, education, and skills.',
      category: "profile",
    },
    {
      id: "2",
      question: "How do I apply for jobs?",
      answer:
        'To apply for jobs, go to the Jobs page from the sidebar, browse available positions, and click "Apply Now" on any job that interests you. Make sure your profile is complete before applying.',
      category: "jobs",
    },
    {
      id: "3",
      question: "How can I track my job applications?",
      answer:
        "Your job applications are tracked automatically in your dashboard. You can see the number of applications sent, interviews scheduled, and application statuses in the main dashboard view.",
      category: "applications",
    },
    {
      id: "4",
      question: "How do I prepare for video interviews?",
      answer:
        "For video interviews, ensure you have a stable internet connection, test your camera and microphone beforehand, choose a quiet location with good lighting, and join the call 5 minutes early.",
      category: "interviews",
    },
    {
      id: "5",
      question: "Can I reschedule an interview?",
      answer:
        "Yes, you can reschedule interviews by going to the Calls page and clicking on the interview you want to reschedule. Contact the interviewer as soon as possible if you need to make changes.",
      category: "interviews",
    },
    {
      id: "6",
      question: "How do I enable dark mode?",
      answer:
        "You can toggle dark mode by clicking the Dark Mode switch in the sidebar. Your preference will be saved automatically.",
      category: "settings",
    },
    {
      id: "7",
      question: "How do I manage my notifications?",
      answer:
        "Notifications can be viewed by clicking the bell icon in the top navigation. You can mark notifications as read or configure notification preferences in your account settings.",
      category: "notifications",
    },
    {
      id: "8",
      question: "What should I include in my profile?",
      answer:
        "Include your professional experience, education, skills, and a professional photo. The more complete your profile, the better your chances of being discovered by recruiters.",
      category: "profile",
    },
  ]

  const categories = [
    { id: "all", name: "All Topics", icon: Book },
    { id: "profile", name: "Profile", icon: Users },
    { id: "jobs", name: "Jobs", icon: Search },
    { id: "applications", name: "Applications", icon: Mail },
    { id: "interviews", name: "Interviews", icon: MessageCircle },
    { id: "settings", name: "Settings", icon: Settings },
  ]

  const filteredFAQs = faqs.filter((faq) => {
    const matchesSearch =
      faq.question.toLowerCase().includes(searchTerm.toLowerCase()) ||
      faq.answer.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesCategory = selectedCategory === "all" || faq.category === selectedCategory
    return matchesSearch && matchesCategory
  })

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    // Mock contact form submission
    alert("Your message has been sent! We'll get back to you within 24 hours.")
    setContactForm({ subject: "", message: "" })
  }

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar />

      <div className="flex-1 p-6">
        <div className="max-w-4xl mx-auto">
          <div className="mb-8">
            <h1 className="text-2xl font-bold text-gray-900 mb-2">Help Center</h1>
            <p className="text-gray-600">Find answers to common questions or get in touch with our support team</p>
          </div>

          {/* Search */}
          <div className="mb-6">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <Input
                placeholder="Search for help..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>

          {/* Categories */}
          <div className="mb-8">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Browse by Category</h2>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
              {categories.map((category) => {
                const Icon = category.icon
                return (
                  <Button
                    key={category.id}
                    variant={selectedCategory === category.id ? "default" : "outline"}
                    onClick={() => setSelectedCategory(category.id)}
                    className="flex flex-col items-center p-4 h-auto"
                  >
                    <Icon className="w-5 h-5 mb-2" />
                    <span className="text-xs">{category.name}</span>
                  </Button>
                )
              })}
            </div>
          </div>

          {/* FAQs */}
          <div className="mb-8">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">
              Frequently Asked Questions
              {selectedCategory !== "all" && (
                <Badge variant="secondary" className="ml-2">
                  {categories.find((c) => c.id === selectedCategory)?.name}
                </Badge>
              )}
            </h2>

            {filteredFAQs.length > 0 ? (
              <Accordion type="single" collapsible className="space-y-2">
                {filteredFAQs.map((faq) => (
                  <AccordionItem key={faq.id} value={faq.id} className="border rounded-lg px-4">
                    <AccordionTrigger className="text-left hover:no-underline">{faq.question}</AccordionTrigger>
                    <AccordionContent className="text-gray-600">{faq.answer}</AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            ) : (
              <Card>
                <CardContent className="p-8 text-center">
                  <Search className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No results found</h3>
                  <p className="text-gray-600">Try adjusting your search terms or browse different categories</p>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Contact Support */}
          <Card>
            <CardHeader>
              <CardTitle>Still need help?</CardTitle>
              <CardDescription>
                Can't find what you're looking for? Send us a message and we'll get back to you.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleContactSubmit} className="space-y-4">
                <div>
                  <label htmlFor="subject" className="block text-sm font-medium text-gray-700 mb-1">
                    Subject
                  </label>
                  <Input
                    id="subject"
                    value={contactForm.subject}
                    onChange={(e) => setContactForm((prev) => ({ ...prev, subject: e.target.value }))}
                    placeholder="What do you need help with?"
                    required
                  />
                </div>
                <div>
                  <label htmlFor="message" className="block text-sm font-medium text-gray-700 mb-1">
                    Message
                  </label>
                  <Textarea
                    id="message"
                    value={contactForm.message}
                    onChange={(e) => setContactForm((prev) => ({ ...prev, message: e.target.value }))}
                    placeholder="Describe your issue or question in detail..."
                    rows={4}
                    required
                  />
                </div>
                <Button type="submit" className="w-full">
                  <Mail className="w-4 h-4 mr-2" />
                  Send Message
                </Button>
              </form>

              <div className="mt-6 pt-6 border-t border-gray-200">
                <h4 className="font-medium text-gray-900 mb-3">Other ways to reach us:</h4>
                <div className="space-y-2 text-sm text-gray-600">
                  <div className="flex items-center space-x-2">
                    <Mail className="w-4 h-4" />
                    <span>support@lucklevel.com</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Phone className="w-4 h-4" />
                    <span>+1 (555) 123-4567</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <MessageCircle className="w-4 h-4" />
                    <span>Live chat available 9 AM - 6 PM EST</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
