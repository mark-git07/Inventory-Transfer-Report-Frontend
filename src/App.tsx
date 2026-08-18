import { useState } from "react"
import { FileUpload } from "@/components/FileUpload"
import { FileList } from "@/components/FileList"
import { ImportDetails } from "@/components/ImportDetails"

type View = "list" | "upload" | "details"

function App() {
  const [view, setView] = useState<View>("list")
  const [selectedFileId, setSelectedFileId] = useState<number | null>(null)

  const handleUploadSuccess = (fileId: number) => {
    setSelectedFileId(fileId)
    setView("details")
  }

  const handleViewDetails = (id: number) => {
    setSelectedFileId(id)
    setView("details")
  }

  const handleBack = () => {
    setSelectedFileId(null)
    setView("list")
  }

  return (
    <div className="min-h-screen bg-gray-100">
      <header className="bg-white shadow">
        <div className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
          <h1 className="text-3xl font-bold text-gray-900">
            Inventory Transfer Report
          </h1>
        </div>
      </header>
      <main>
        <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
          {view === "list" && (
            <div className="space-y-6">
              <div className="bg-white shadow sm:rounded-lg p-6">
                <h2 className="text-lg font-semibold mb-4">Upload Excel File</h2>
                <FileUpload onUploadSuccess={handleUploadSuccess} />
              </div>
              <div className="bg-white shadow sm:rounded-lg p-6">
                <h2 className="text-lg font-semibold mb-4">Imported Files</h2>
                <FileList onViewDetails={handleViewDetails} />
              </div>
            </div>
          )}

          {view === "details" && selectedFileId && (
            <ImportDetails fileId={selectedFileId} onBack={handleBack} />
          )}
        </div>
      </main>
    </div>
  )
}

export default App
