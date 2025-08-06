"use client"

import { useState, useEffect } from "react"
import { API_BASE_URL } from "../../config/api.js"
import { Card } from "../ui/Card"
import { Button } from "../ui/Button"
import { Input } from "../ui/Input"
import { Label } from "../ui/Label"
import { Bell, Trash2 } from "lucide-react"

const AnnouncementForm = () => {
  const [announcements, setAnnouncements] = useState([])
  const [loading, setLoading] = useState(true)
  const [formData, setFormData] = useState({
    title: "",
    content: "",
  })

  useEffect(() => {
    const fetchAnnouncements = async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/api/announcements`, {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        })

        if (response.ok) {
          const data = await response.json()
          setAnnouncements(data)
        } else {
          console.error("Failed to fetch announcements")
        }

        setLoading(false)
      } catch (error) {
        console.error("Error fetching announcements:", error)
        setLoading(false)
      }
    }

    fetchAnnouncements()
  }, [])

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    try {
      const response = await fetch(`${API_BASE_URL}/api/admin/announcements`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
        body: JSON.stringify(formData),
      })

      if (response.ok) {
        const data = await response.json()
        setAnnouncements([data, ...announcements])
        setFormData({
          title: "",
          content: "",
        })
      } else {
        console.error("Failed to create announcement")
      }
    } catch (error) {
      console.error("Error creating announcement:", error)
    }
  }

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this announcement?")) {
      try {
        const response = await fetch(`${API_BASE_URL}/api/admin/announcements/${id}`, {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        })

        if (response.ok) {
          setAnnouncements(announcements.filter((announcement) => announcement.id !== id))
        } else {
          console.error("Failed to delete announcement")
        }
      } catch (error) {
        console.error("Error deleting announcement:", error)
      }
    }
  }

  return (
    <div className="space-y-6">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-white mb-2">Announcements</h2>
        <p className="text-gray-300">Create and manage gym announcements for all members</p>
      </div>
      
      <Card className="p-6 bg-gray-800 border-gray-600">
        <h3 className="text-xl font-semibold mb-4 text-white">Create New Announcement</h3>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="title" className="text-gray-200">Title</Label>
            <Input id="title" name="title" value={formData.title} onChange={handleChange} className="bg-gray-700 border-gray-600 text-white" required />
          </div>
          <div className="space-y-2">
            <Label htmlFor="content" className="text-gray-200">Content</Label>
            <textarea
              id="content"
              name="content"
              rows="4"
              className="w-full p-2 border border-gray-600 rounded-md bg-gray-700 text-white"
              value={formData.content}
              onChange={handleChange}
              required
            ></textarea>
          </div>
          <Button type="submit" className="bg-green-600 hover:bg-green-700">
            <Bell className="mr-2 h-4 w-4" />
            Post Announcement
          </Button>
        </form>
      </Card>

      <div>
        <h2 className="text-xl font-semibold mb-4 text-white">All Announcements</h2>

        {loading ? (
          <p className="text-gray-300">Loading announcements...</p>
        ) : announcements.length === 0 ? (
          <Card className="p-6 text-center bg-gray-800 border-gray-600">
            <Bell className="h-12 w-12 mx-auto text-gray-400 mb-2" />
            <h3 className="text-lg font-medium text-white">No announcements</h3>
            <p className="text-gray-400">Create your first announcement above.</p>
          </Card>
        ) : (
          <div className="space-y-4">
            {announcements.map((announcement) => (
              <Card key={announcement.id} className="p-4 bg-gray-800 border-gray-600">
                <div className="flex justify-between items-start">
                  <h3 className="text-lg font-medium text-white">{announcement.title}</h3>
                  <Button
                    size="sm"
                    variant="ghost"
                    className="text-red-400 h-8 w-8 p-0 hover:bg-red-900/50"
                    onClick={() => handleDelete(announcement.id)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
                <p className="mt-2 text-gray-200">{announcement.content}</p>
                <div className="mt-3 flex justify-between text-sm text-gray-400">
                  <span>Posted by: {announcement.createdBy || "Admin"}</span>
                  <span>{new Date(announcement.createdAt).toLocaleDateString()}</span>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default AnnouncementForm
