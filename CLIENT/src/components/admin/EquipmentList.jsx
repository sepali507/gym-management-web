"use client"

import { useState, useEffect } from "react"
import { API_BASE_URL } from "../../config/api.js"
import { Table } from "../ui/Table"
import { Button } from "../ui/Button"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "../ui/Dialog"
import { Input } from "../ui/Input"
import { Label } from "../ui/Label"
import { Dumbbell, Edit, Trash2, Search } from "lucide-react"

const EquipmentList = () => {
  const [equipment, setEquipment] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [showAddDialog, setShowAddDialog] = useState(false)
  const [showEditDialog, setShowEditDialog] = useState(false)
  const [editingEquipment, setEditingEquipment] = useState(null)
  const [newEquipment, setNewEquipment] = useState({
    name: "",
    category: "",
    purchaseDate: "",
    condition: "good",
  })

  useEffect(() => {
    // Fetch equipment from the backend
    const fetchEquipment = async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/api/admin/equipment`, {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        })

        if (response.ok) {
          const data = await response.json()
          setEquipment(data)
        } else {
          console.error("Failed to fetch equipment")
        }

        setLoading(false)
      } catch (error) {
        console.error("Error fetching equipment:", error)
        setLoading(false)
      }
    }

    fetchEquipment()
  }, [])

  const handleAddEquipment = async (e) => {
    e.preventDefault()

    try {
      const response = await fetch(`${API_BASE_URL}/api/admin/equipment`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
        body: JSON.stringify(newEquipment),
      })

      if (response.ok) {
        const data = await response.json()
        setEquipment([...equipment, data])
        setShowAddDialog(false)
        setNewEquipment({
          name: "",
          category: "",
          purchaseDate: "",
          condition: "good",
        })
      } else {
        console.error("Failed to add equipment")
      }
    } catch (error) {
      console.error("Error adding equipment:", error)
    }
  }

  const handleEditEquipment = (item) => {
    setEditingEquipment({
      id: item.id,
      name: item.name,
      category: item.category,
      purchaseDate: item.purchaseDate || item.purchase_date,
      condition: item.condition,
    })
    setShowEditDialog(true)
  }

  const handleUpdateEquipment = async (e) => {
    e.preventDefault()

    try {
      const response = await fetch(`${API_BASE_URL}/api/admin/equipment/${editingEquipment.id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
        body: JSON.stringify({
          name: editingEquipment.name,
          category: editingEquipment.category,
          purchaseDate: editingEquipment.purchaseDate,
          condition: editingEquipment.condition,
        }),
      })

      if (response.ok) {
        const updatedEquipment = await response.json()
        setEquipment(equipment.map(item =>
          item.id === editingEquipment.id ? updatedEquipment : item
        ))
        setShowEditDialog(false)
        setEditingEquipment(null)
      } else {
        console.error("Failed to update equipment")
      }
    } catch (error) {
      console.error("Error updating equipment:", error)
    }
  }

  const handleDeleteEquipment = async (id) => {
    if (window.confirm("Are you sure you want to delete this equipment?")) {
      try {
        const response = await fetch(`${API_BASE_URL}/api/admin/equipment/${id}`, {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        })

        if (response.ok) {
          setEquipment(equipment.filter((item) => item.id !== id))
        } else {
          console.error("Failed to delete equipment")
        }
      } catch (error) {
        console.error("Error deleting equipment:", error)
      }
    }
  }

  const filteredEquipment = equipment.filter(
    (item) =>
      item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.category.toLowerCase().includes(searchTerm.toLowerCase()),
  )

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row gap-4 justify-between items-start sm:items-center">
        <div>
          <h2 className="text-2xl font-bold text-white mb-2">Equipment Management</h2>
          <p className="text-gray-300">Manage gym equipment and track their condition</p>
        </div>
        <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
          <DialogTrigger asChild>
            <Button className="bg-purple-600 hover:bg-purple-700">
              <Dumbbell className="mr-2 h-4 w-4" />
              Add Equipment
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add New Equipment</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleAddEquipment} className="space-y-4">
              <div>
                <Label htmlFor="name">Equipment Name</Label>
                <Input
                  id="name"
                  value={newEquipment.name}
                  onChange={(e) => setNewEquipment({ ...newEquipment, name: e.target.value })}
                  required
                />
              </div>
              <div>
                <Label htmlFor="category">Category</Label>
                <Input
                  id="category"
                  value={newEquipment.category}
                  onChange={(e) => setNewEquipment({ ...newEquipment, category: e.target.value })}
                  required
                />
              </div>
              <div>
                <Label htmlFor="purchaseDate">Purchase Date</Label>
                <Input
                  id="purchaseDate"
                  type="date"
                  value={newEquipment.purchaseDate}
                  onChange={(e) => setNewEquipment({ ...newEquipment, purchaseDate: e.target.value })}
                  required
                />
              </div>
              <div>
                <Label htmlFor="condition">Condition</Label>
                <select
                  id="condition"
                  className="w-full p-2 border border-gray-600 rounded bg-gray-700 text-white"
                  value={newEquipment.condition}
                  onChange={(e) => setNewEquipment({ ...newEquipment, condition: e.target.value })}
                >
                  <option value="excellent">Excellent</option>
                  <option value="good">Good</option>
                  <option value="fair">Fair</option>
                  <option value="poor">Poor</option>
                  <option value="maintenance">Needs Maintenance</option>
                </select>
              </div>
              <div className="flex justify-end gap-2">
                <Button type="button" variant="outline" onClick={() => setShowAddDialog(false)}>
                  Cancel
                </Button>
                <Button type="submit">Add Equipment</Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>

        {/* Edit Equipment Dialog */}
        <Dialog open={showEditDialog} onOpenChange={setShowEditDialog}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Edit Equipment</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleUpdateEquipment} className="space-y-4">
              <div>
                <Label htmlFor="edit-name">Equipment Name</Label>
                <Input
                  id="edit-name"
                  value={editingEquipment?.name || ""}
                  onChange={(e) => setEditingEquipment({ ...editingEquipment, name: e.target.value })}
                  required
                />
              </div>
              <div>
                <Label htmlFor="edit-category">Category</Label>
                <Input
                  id="edit-category"
                  value={editingEquipment?.category || ""}
                  onChange={(e) => setEditingEquipment({ ...editingEquipment, category: e.target.value })}
                  required
                />
              </div>
              <div>
                <Label htmlFor="edit-purchaseDate">Purchase Date</Label>
                <Input
                  id="edit-purchaseDate"
                  type="date"
                  value={editingEquipment?.purchaseDate || ""}
                  onChange={(e) => setEditingEquipment({ ...editingEquipment, purchaseDate: e.target.value })}
                  required
                />
              </div>
              <div>
                <Label htmlFor="edit-condition">Condition</Label>
                <select
                  id="edit-condition"
                  className="w-full p-2 border border-gray-600 rounded bg-gray-700 text-white"
                  value={editingEquipment?.condition || "good"}
                  onChange={(e) => setEditingEquipment({ ...editingEquipment, condition: e.target.value })}
                >
                  <option value="excellent">Excellent</option>
                  <option value="good">Good</option>
                  <option value="fair">Fair</option>
                  <option value="poor">Poor</option>
                  <option value="maintenance">Needs Maintenance</option>
                </select>
              </div>
              <div className="flex justify-end gap-2">
                <Button type="button" variant="outline" onClick={() => {
                  setShowEditDialog(false)
                  setEditingEquipment(null)
                }}>
                  Cancel
                </Button>
                <Button type="submit" className="bg-purple-600 hover:bg-purple-700">
                  Update Equipment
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
            placeholder="Search equipment..."
            className="pl-8"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="text-sm text-gray-400">
          {filteredEquipment.length} equipment item(s) found
        </div>
      </div>

      {loading ? (
        <p className="text-gray-300">Loading equipment...</p>
      ) : (
        <div className="border border-gray-600 rounded-md bg-gray-800">
          <Table>
            <thead>
              <tr className="bg-gray-700">
                <th className="p-2 text-left text-gray-200">Name</th>
                <th className="p-2 text-left text-gray-200">Category</th>
                <th className="p-2 text-left text-gray-200">Purchase Date</th>
                <th className="p-2 text-left text-gray-200">Condition</th>
                <th className="p-2 text-left text-gray-200">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredEquipment.length > 0 ? (
                filteredEquipment.map((item) => (
                  <tr key={item.id} className="border-t border-gray-600 hover:bg-gray-700">
                    <td className="p-2 text-gray-200">{item.name}</td>
                    <td className="p-2 text-gray-200">{item.category}</td>
                    <td className="p-2 text-gray-200">{new Date(item.purchaseDate).toLocaleDateString()}</td>
                    <td className="p-2">
                      <span
                        className={`px-2 py-1 rounded-full text-xs ${
                          item.condition === "excellent"
                            ? "bg-green-900/50 text-green-300"
                            : item.condition === "good"
                              ? "bg-blue-900/50 text-blue-300"
                              : item.condition === "fair"
                                ? "bg-yellow-900/50 text-yellow-300"
                                : item.condition === "poor"
                                  ? "bg-orange-900/50 text-orange-300"
                                  : "bg-red-900/50 text-red-300"
                        }`}
                      >
                        {item.condition}
                      </span>
                    </td>
                    <td className="p-2">
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleEditEquipment(item)}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          className="text-red-500"
                          onClick={() => handleDeleteEquipment(item.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="5" className="p-4 text-center text-gray-400">
                    No equipment found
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

export default EquipmentList
