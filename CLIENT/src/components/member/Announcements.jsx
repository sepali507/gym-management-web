import { Card } from "../ui/Card"
import { Bell } from "lucide-react"

const Announcements = ({ announcements }) => {
  return (
    <div>
      <h2 className="text-xl font-semibold mb-4 text-white">All Announcements</h2>

      {announcements.length === 0 ? (
        <Card className="p-6 text-center bg-gray-800 border-gray-600">
          <Bell className="h-12 w-12 mx-auto text-gray-400 mb-2" />
          <h3 className="text-lg font-medium text-white">No announcements</h3>
          <p className="text-gray-400">Check back later for gym announcements.</p>
        </Card>
      ) : (
        <div className="space-y-4">
          {announcements.map((announcement) => (
            <Card key={announcement.id} className="p-4 bg-gray-800 border-gray-600">
              <h3 className="text-lg font-medium text-white">{announcement.title}</h3>
              <p className="mt-2 text-gray-200">{announcement.content}</p>
              <div className="mt-3 flex justify-between text-sm text-gray-400">
                <span>Posted by: {announcement.createdBy}</span>
                <span>{new Date(announcement.createdAt).toLocaleDateString()}</span>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}

export default Announcements
