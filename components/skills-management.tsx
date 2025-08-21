"use client"

import { useState, useEffect } from "react"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Trash2, Plus, Edit2, Save, X } from "lucide-react"
import { toast } from "sonner"

interface Skill {
  id: string
  skill: string
  level: "Beginner" | "Intermediate" | "Advanced" | "Expert"
  created_at: string
}

interface SkillsManagementProps {
  userId: string
}

export default function SkillsManagement({ userId }: SkillsManagementProps) {
  const [skills, setSkills] = useState<Skill[]>([])
  const [loading, setLoading] = useState(true)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [newSkill, setNewSkill] = useState({ skill: "", level: "Beginner" as const })
  const [editSkill, setEditSkill] = useState({ skill: "", level: "Beginner" as const })
  const supabase = createClient()

  useEffect(() => {
    fetchSkills()
  }, [])

  const fetchSkills = async () => {
    try {
      // Get profile first
      const { data: profile } = await supabase.from("profiles").select("id").eq("user_id", userId).single()

      if (!profile) return

      const { data, error } = await supabase
        .from("user_skills")
        .select("*")
        .eq("profile_id", profile.id)
        .order("created_at", { ascending: false })

      if (error) throw error
      setSkills(data || [])
    } catch (error) {
      console.error("Error fetching skills:", error)
      toast.error("Failed to load skills")
    } finally {
      setLoading(false)
    }
  }

  const addSkill = async () => {
    if (!newSkill.skill.trim()) {
      toast.error("Please enter a skill name")
      return
    }

    try {
      // Get profile first
      const { data: profile } = await supabase.from("profiles").select("id").eq("user_id", userId).single()

      if (!profile) throw new Error("Profile not found")

      const { data, error } = await supabase
        .from("user_skills")
        .insert([
          {
            profile_id: profile.id,
            skill: newSkill.skill.trim(),
            level: newSkill.level,
          },
        ])
        .select()
        .single()

      if (error) throw error

      setSkills([data, ...skills])
      setNewSkill({ skill: "", level: "Beginner" })
      toast.success("Skill added successfully")
    } catch (error) {
      console.error("Error adding skill:", error)
      toast.error("Failed to add skill")
    }
  }

  const updateSkill = async (id: string) => {
    if (!editSkill.skill.trim()) {
      toast.error("Please enter a skill name")
      return
    }

    try {
      const { data, error } = await supabase
        .from("user_skills")
        .update({
          skill: editSkill.skill.trim(),
          level: editSkill.level,
        })
        .eq("id", id)
        .select()
        .single()

      if (error) throw error

      setSkills(skills.map((skill) => (skill.id === id ? data : skill)))
      setEditingId(null)
      toast.success("Skill updated successfully")
    } catch (error) {
      console.error("Error updating skill:", error)
      toast.error("Failed to update skill")
    }
  }

  const deleteSkill = async (id: string) => {
    try {
      const { error } = await supabase.from("user_skills").delete().eq("id", id)

      if (error) throw error

      setSkills(skills.filter((skill) => skill.id !== id))
      toast.success("Skill deleted successfully")
    } catch (error) {
      console.error("Error deleting skill:", error)
      toast.error("Failed to delete skill")
    }
  }

  const startEdit = (skill: Skill) => {
    setEditingId(skill.id)
    setEditSkill({ skill: skill.skill, level: skill.level })
  }

  const cancelEdit = () => {
    setEditingId(null)
    setEditSkill({ skill: "", level: "Beginner" })
  }

  const getLevelColor = (level: string) => {
    switch (level) {
      case "Beginner":
        return "bg-blue-100 text-blue-800"
      case "Intermediate":
        return "bg-green-100 text-green-800"
      case "Advanced":
        return "bg-orange-100 text-orange-800"
      case "Expert":
        return "bg-purple-100 text-purple-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Add New Skill */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Plus className="h-5 w-5" />
            Add New Skill
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="md:col-span-2">
              <Label htmlFor="skill-name">Skill Name</Label>
              <Input
                id="skill-name"
                placeholder="e.g., React, Python, Project Management"
                value={newSkill.skill}
                onChange={(e) => setNewSkill({ ...newSkill, skill: e.target.value })}
                onKeyPress={(e) => e.key === "Enter" && addSkill()}
              />
            </div>
            <div>
              <Label htmlFor="skill-level">Level</Label>
              <Select value={newSkill.level} onValueChange={(value: any) => setNewSkill({ ...newSkill, level: value })}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Beginner">Beginner</SelectItem>
                  <SelectItem value="Intermediate">Intermediate</SelectItem>
                  <SelectItem value="Advanced">Advanced</SelectItem>
                  <SelectItem value="Expert">Expert</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <Button onClick={addSkill} className="mt-4">
            <Plus className="h-4 w-4 mr-2" />
            Add Skill
          </Button>
        </CardContent>
      </Card>

      {/* Skills List */}
      <Card>
        <CardHeader>
          <CardTitle>Your Skills ({skills.length})</CardTitle>
        </CardHeader>
        <CardContent>
          {skills.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <p>No skills added yet. Add your first skill above!</p>
            </div>
          ) : (
            <div className="space-y-3">
              {skills.map((skill) => (
                <div key={skill.id} className="flex items-center justify-between p-4 border rounded-lg">
                  {editingId === skill.id ? (
                    <div className="flex items-center gap-3 flex-1">
                      <Input
                        value={editSkill.skill}
                        onChange={(e) => setEditSkill({ ...editSkill, skill: e.target.value })}
                        className="flex-1"
                      />
                      <Select
                        value={editSkill.level}
                        onValueChange={(value: any) => setEditSkill({ ...editSkill, level: value })}
                      >
                        <SelectTrigger className="w-32">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Beginner">Beginner</SelectItem>
                          <SelectItem value="Intermediate">Intermediate</SelectItem>
                          <SelectItem value="Advanced">Advanced</SelectItem>
                          <SelectItem value="Expert">Expert</SelectItem>
                        </SelectContent>
                      </Select>
                      <div className="flex gap-2">
                        <Button size="sm" onClick={() => updateSkill(skill.id)}>
                          <Save className="h-4 w-4" />
                        </Button>
                        <Button size="sm" variant="outline" onClick={cancelEdit}>
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <div className="flex items-center gap-3">
                        <span className="font-medium">{skill.skill}</span>
                        <Badge className={getLevelColor(skill.level)}>{skill.level}</Badge>
                      </div>
                      <div className="flex gap-2">
                        <Button size="sm" variant="outline" onClick={() => startEdit(skill)}>
                          <Edit2 className="h-4 w-4" />
                        </Button>
                        <Button size="sm" variant="destructive" onClick={() => deleteSkill(skill.id)}>
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </>
                  )}
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
