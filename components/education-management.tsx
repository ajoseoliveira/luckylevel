"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Plus, Edit2, Trash2, Save, X, GraduationCap } from "lucide-react"
import { toast } from "@/hooks/use-toast"

interface Education {
  id: string
  institution: string
  degree: string
  field_of_study: string
  start_date: string
  end_date: string | null
  is_current: boolean
  description: string | null
  grade: string | null
}

export default function EducationManagement() {
  const [educations, setEducations] = useState<Education[]>([])
  const [loading, setLoading] = useState(true)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [showAddForm, setShowAddForm] = useState(false)
  const [formData, setFormData] = useState({
    institution: "",
    degree: "",
    field_of_study: "",
    start_date: "",
    end_date: "",
    is_current: false,
    description: "",
    grade: "",
  })

  const supabase = createClient()

  useEffect(() => {
    fetchEducations()
  }, [])

  const fetchEducations = async () => {
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser()
      if (!user) return

      // Get profile first
      const { data: profile } = await supabase.from("profiles").select("id").eq("user_id", user.id).single()

      if (!profile) return

      const { data, error } = await supabase
        .from("user_education")
        .select("*")
        .eq("profile_id", profile.id)
        .order("start_date", { ascending: false })

      if (error) throw error
      setEducations(data || [])
    } catch (error) {
      console.error("Error fetching educations:", error)
      toast({
        title: "Error",
        description: "Failed to load education data",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    try {
      const {
        data: { user },
      } = await supabase.auth.getUser()
      if (!user) return

      // Get profile first
      const { data: profile } = await supabase.from("profiles").select("id").eq("user_id", user.id).single()

      if (!profile) return

      const educationData = {
        ...formData,
        profile_id: profile.id,
        end_date: formData.is_current ? null : formData.end_date || null,
        description: formData.description || null,
        grade: formData.grade || null,
      }

      if (editingId) {
        const { error } = await supabase.from("user_education").update(educationData).eq("id", editingId)

        if (error) throw error
        toast({
          title: "Success",
          description: "Education updated successfully",
        })
      } else {
        const { error } = await supabase.from("user_education").insert([educationData])

        if (error) throw error
        toast({
          title: "Success",
          description: "Education added successfully",
        })
      }

      resetForm()
      fetchEducations()
    } catch (error) {
      console.error("Error saving education:", error)
      toast({
        title: "Error",
        description: "Failed to save education",
        variant: "destructive",
      })
    }
  }

  const handleEdit = (education: Education) => {
    setFormData({
      institution: education.institution,
      degree: education.degree,
      field_of_study: education.field_of_study,
      start_date: education.start_date,
      end_date: education.end_date || "",
      is_current: education.is_current,
      description: education.description || "",
      grade: education.grade || "",
    })
    setEditingId(education.id)
    setShowAddForm(true)
  }

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this education?")) return

    try {
      const { error } = await supabase.from("user_education").delete().eq("id", id)

      if (error) throw error

      toast({
        title: "Success",
        description: "Education deleted successfully",
      })
      fetchEducations()
    } catch (error) {
      console.error("Error deleting education:", error)
      toast({
        title: "Error",
        description: "Failed to delete education",
        variant: "destructive",
      })
    }
  }

  const resetForm = () => {
    setFormData({
      institution: "",
      degree: "",
      field_of_study: "",
      start_date: "",
      end_date: "",
      is_current: false,
      description: "",
      grade: "",
    })
    setEditingId(null)
    setShowAddForm(false)
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
    })
  }

  if (loading) {
    return (
      <div className="animate-pulse space-y-4">
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-32 bg-gray-200 rounded-lg"></div>
        ))}
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Add Education Button */}
      {!showAddForm && (
        <Button onClick={() => setShowAddForm(true)} className="w-full sm:w-auto">
          <Plus className="w-4 h-4 mr-2" />
          Add Education
        </Button>
      )}

      {/* Add/Edit Form */}
      {showAddForm && (
        <Card>
          <CardHeader>
            <CardTitle>{editingId ? "Edit Education" : "Add New Education"}</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="institution">Institution *</Label>
                  <Input
                    id="institution"
                    value={formData.institution}
                    onChange={(e) => setFormData({ ...formData, institution: e.target.value })}
                    placeholder="University of Example"
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="degree">Degree *</Label>
                  <Select
                    value={formData.degree}
                    onValueChange={(value) => setFormData({ ...formData, degree: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select degree" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="High School">High School</SelectItem>
                      <SelectItem value="Associate">Associate</SelectItem>
                      <SelectItem value="Bachelor">Bachelor</SelectItem>
                      <SelectItem value="Master">Master</SelectItem>
                      <SelectItem value="PhD">PhD</SelectItem>
                      <SelectItem value="Certificate">Certificate</SelectItem>
                      <SelectItem value="Other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div>
                <Label htmlFor="field_of_study">Field of Study *</Label>
                <Input
                  id="field_of_study"
                  value={formData.field_of_study}
                  onChange={(e) => setFormData({ ...formData, field_of_study: e.target.value })}
                  placeholder="Computer Science"
                  required
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="start_date">Start Date *</Label>
                  <Input
                    id="start_date"
                    type="month"
                    value={formData.start_date}
                    onChange={(e) => setFormData({ ...formData, start_date: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="end_date">End Date</Label>
                  <Input
                    id="end_date"
                    type="month"
                    value={formData.end_date}
                    onChange={(e) => setFormData({ ...formData, end_date: e.target.value })}
                    disabled={formData.is_current}
                  />
                </div>
              </div>

              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  id="is_current"
                  checked={formData.is_current}
                  onChange={(e) => setFormData({ ...formData, is_current: e.target.checked })}
                  className="rounded"
                />
                <Label htmlFor="is_current">Currently studying here</Label>
              </div>

              <div>
                <Label htmlFor="grade">Grade/GPA</Label>
                <Input
                  id="grade"
                  value={formData.grade}
                  onChange={(e) => setFormData({ ...formData, grade: e.target.value })}
                  placeholder="3.8 GPA, First Class Honours, etc."
                />
              </div>

              <div>
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Relevant coursework, achievements, activities..."
                  rows={3}
                />
              </div>

              <div className="flex gap-2">
                <Button type="submit">
                  <Save className="w-4 h-4 mr-2" />
                  {editingId ? "Update" : "Add"} Education
                </Button>
                <Button type="button" variant="outline" onClick={resetForm}>
                  <X className="w-4 h-4 mr-2" />
                  Cancel
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {/* Education List */}
      <div className="space-y-4">
        {educations.length === 0 ? (
          <Card>
            <CardContent className="text-center py-8">
              <GraduationCap className="w-12 h-12 mx-auto text-gray-400 mb-4" />
              <p className="text-gray-500">No education added yet</p>
              <p className="text-sm text-gray-400">Add your educational background to showcase your qualifications</p>
            </CardContent>
          </Card>
        ) : (
          educations.map((education) => (
            <Card key={education.id}>
              <CardContent className="pt-6">
                <div className="flex justify-between items-start mb-4">
                  <div className="flex-1">
                    <h3 className="font-semibold text-lg">
                      {education.degree} in {education.field_of_study}
                    </h3>
                    <p className="text-gray-600">{education.institution}</p>
                    <div className="flex items-center gap-2 mt-2">
                      <span className="text-sm text-gray-500">
                        {formatDate(education.start_date)} -{" "}
                        {education.is_current ? "Present" : education.end_date ? formatDate(education.end_date) : "N/A"}
                      </span>
                      {education.is_current && <Badge variant="secondary">Current</Badge>}
                      {education.grade && <Badge variant="outline">{education.grade}</Badge>}
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" onClick={() => handleEdit(education)}>
                      <Edit2 className="w-4 h-4" />
                    </Button>
                    <Button variant="outline" size="sm" onClick={() => handleDelete(education.id)}>
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
                {education.description && <p className="text-gray-600 text-sm">{education.description}</p>}
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  )
}
