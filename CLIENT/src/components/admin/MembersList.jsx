"use client"

import { useState, useEffect } from "react"
import { API_BASE_URL } from "../../config/api.js"
import { Table } from "../ui/Table"
import { Button } from "../ui/Button"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "../ui/Dialog"
import { Input } from "../ui/Input"
import { Label } from "../ui/Label"
import { UserPlus, Edit, Trash2, Search } from "lucide-react"

const MembersList = () => {
  const [members, setMembers] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [showAddDialog, setShowAddDialog] = useState(false)
  const [showEditDialog, setShowEditDialog] = useState(false)
  const [editingMember, setEditingMember] = useState(null)
  const [newMember, setNewMember] = useState({
    name: "",
    email: "",
    phone: "",
    membershipType: "basic",
  })

  useEffect(() => {
    // Fetch members from the backend
    const fetchMembers = async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/api/admin/members`, {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        })

        if (response.ok) {
          const data = await response.json()
          setMembers(data)
        } else {
          console.error("Failed to fetch members")
        }

        setLoading(false)
      } catch (error) {
        console.error("Error fetching members:", error)
        setLoading(false)
      }
    }

    fetchMembers()
  }, [])

  const handleAddMember = async (e) => {
    e.preventDefault()

    try {
      const response = await fetch(`${API_BASE_URL}/api/admin/members`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
        body: JSON.stringify(newMember),
      })

      if (response.ok) {
        const data = await response.json()
        setMembers([...members, data])
        setShowAddDialog(false)
        setNewMember({
          name: "",
          email: "",
          phone: "",
          membershipType: "basic",
        })
      } else {
        console.error("Failed to add member")
      }
    } catch (error) {
      console.error("Error adding member:", error)
    }
  }

  const handleEditMember = (member) => {
    setEditingMember({
      id: member.id,
      name: member.name,
      email: member.email,
      phone: member.phone,
      membershipType: member.membership_type || member.membershipType,
    })
    setShowEditDialog(true)
  }

  const handleUpdateMember = async (e) => {
    e.preventDefault()

    try {
      const response = await fetch(`${API_BASE_URL}/api/admin/members/${editingMember.id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
        body: JSON.stringify({
          name: editingMember.name,
          email: editingMember.email,
          phone: editingMember.phone,
          membershipType: editingMember.membershipType,
        }),
      })

      if (response.ok) {
        const updatedMember = await response.json()
        setMembers(members.map(member =>
          member.id === editingMember.id ? updatedMember : member
        ))
        setShowEditDialog(false)
        setEditingMember(null)
      } else {
        console.error("Failed to update member")
      }
    } catch (error) {
      console.error("Error updating member:", error)
    }
  }

  const handleDeleteMember = async (id) => {
    if (window.confirm("Are you sure you want to delete this member?")) {
      try {
        const response = await fetch(`${API_BASE_URL}/api/admin/members/${id}`, {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        })

        if (response.ok) {
          setMembers(members.filter((member) => member.id !== id))
        } else {
          console.error("Failed to delete member")
        }
      } catch (error) {
        console.error("Error deleting member:", error)
      }
    }
  }

  const filteredMembers = members.filter(
    (member) =>
      member.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      member.email.toLowerCase().includes(searchTerm.toLowerCase()),
  )

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row gap-4 justify-between items-start sm:items-center">
        <div>
          <h2 className="text-2xl font-bold text-white mb-2">Members Management</h2>
          <p className="text-gray-300">Manage gym members and their memberships</p>
        </div>
        <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
          <DialogTrigger asChild>
            <Button className="bg-blue-600 hover:bg-blue-700">
              <UserPlus className="mr-2 h-4 w-4" />
              Add Member
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add New Member</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleAddMember} className="space-y-4">
              <div>
                <Label htmlFor="name">Name</Label>
                <Input
                  id="name"
                  value={newMember.name}
                  onChange={(e) => setNewMember({ ...newMember, name: e.target.value })}
                  required
                />
              </div>
              <div>
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  value={newMember.email}
                  onChange={(e) => setNewMember({ ...newMember, email: e.target.value })}
                  required
                />
              </div>
              <div>
                <Label htmlFor="phone">Phone</Label>
                <Input
                  id="phone"
                  value={newMember.phone}
                  onChange={(e) => setNewMember({ ...newMember, phone: e.target.value })}
                  required
                />
              </div>
              <div>
                <Label htmlFor="membershipType">Membership Type</Label>
                <select
                  id="membershipType"
                  className="w-full p-2 border border-gray-600 rounded bg-gray-700 text-white"
                  value={newMember.membershipType}
                  onChange={(e) => setNewMember({ ...newMember, membershipType: e.target.value })}
                >
                  <option value="basic">Basic</option>
                  <option value="premium">Premium</option>
                  <option value="vip">VIP</option>
                </select>
              </div>
              <div className="flex justify-end gap-2">
                <Button type="button" variant="outline" onClick={() => setShowAddDialog(false)}>
                  Cancel
                </Button>
                <Button type="submit">Add Member</Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>

        {/* Edit Member Dialog */}
        <Dialog open={showEditDialog} onOpenChange={setShowEditDialog}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Edit Member</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleUpdateMember} className="space-y-4">
              <div>
                <Label htmlFor="edit-name">Name</Label>
                <Input
                  id="edit-name"
                  value={editingMember?.name || ""}
                  onChange={(e) => setEditingMember({ ...editingMember, name: e.target.value })}
                  required
                />
              </div>
              <div>
                <Label htmlFor="edit-email">Email</Label>
                <Input
                  id="edit-email"
                  type="email"
                  value={editingMember?.email || ""}
                  onChange={(e) => setEditingMember({ ...editingMember, email: e.target.value })}
                  required
                />
              </div>
              <div>
                <Label htmlFor="edit-phone">Phone</Label>
                <Input
                  id="edit-phone"
                  value={editingMember?.phone || ""}
                  onChange={(e) => setEditingMember({ ...editingMember, phone: e.target.value })}
                  required
                />
              </div>
              <div>
                <Label htmlFor="edit-membershipType">Membership Type</Label>
                <select
                  id="edit-membershipType"
                  className="w-full p-2 border border-gray-600 rounded bg-gray-700 text-white"
                  value={editingMember?.membershipType || "basic"}
                  onChange={(e) => setEditingMember({ ...editingMember, membershipType: e.target.value })}
                >
                  <option value="basic">Basic</option>
                  <option value="premium">Premium</option>
                  <option value="vip">VIP</option>
                </select>
              </div>
              <div className="flex justify-end gap-2">
                <Button type="button" variant="outline" onClick={() => {
                  setShowEditDialog(false)
                  setEditingMember(null)
                }}>
                  Cancel
                </Button>
                <Button type="submit" className="bg-blue-600 hover:bg-blue-700">
                  Update Member
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Search Bar */}
      <div className="flex justify-between items-center">
        <div className="relative w-64">
          <Search className="absolute left-2 top-2.5 h-4 w-4 text-gray-500" />
          <Input
            placeholder="Search members..."
            className="pl-8"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="text-sm text-gray-400">
          {filteredMembers.length} member(s) found
        </div>
      </div>

      {loading ? (
        <p className="text-gray-300">Loading members...</p>
      ) : (
        <div className="border border-gray-600 rounded-md bg-gray-800">
          <Table>
            <thead>
              <tr className="bg-gray-700">
                <th className="p-2 text-left text-gray-200">Name</th>
                <th className="p-2 text-left text-gray-200">Email</th>
                <th className="p-2 text-left text-gray-200">Phone</th>
                <th className="p-2 text-left text-gray-200">Membership</th>
                <th className="p-2 text-left text-gray-200">Status</th>
                <th className="p-2 text-left text-gray-200">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredMembers.length > 0 ? (
                filteredMembers.map((member) => (
                  <tr key={member.id} className="border-t border-gray-600 hover:bg-gray-700">
                    <td className="p-2 text-gray-200">{member.name}</td>
                    <td className="p-2 text-gray-200">{member.email}</td>
                    <td className="p-2 text-gray-200">{member.phone}</td>
                    <td className="p-2 capitalize text-gray-200">{member.membership_type || member.membershipType}</td>
                    <td className="p-2">
                      <span
                        className={`px-2 py-1 rounded-full text-xs ${
                          member.status === "active"
                            ? "bg-green-900/50 text-green-300"
                            : member.status === "inactive"
                              ? "bg-red-900/50 text-red-300"
                              : "bg-yellow-900/50 text-yellow-300"
                        }`}
                      >
                        {member.status || "active"}
                      </span>
                    </td>
                    <td className="p-2">
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleEditMember(member)}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          className="text-red-500"
                          onClick={() => handleDeleteMember(member.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6" className="p-4 text-center text-gray-400">
                    No members found
                  </td>
                </tr>
              )}
            </tbody>
          </Table>
        </div>
      )}
    </div>
  )
}

export default MembersList
