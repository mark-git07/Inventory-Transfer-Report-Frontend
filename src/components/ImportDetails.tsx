import { useState, useEffect, useMemo } from "react"
import { ColumnDef } from "@tanstack/react-table"
import { format } from "date-fns"
import { DataTable } from "@/components/ui/data-table"
import { excelApi, ExcelFile, ExcelSheet } from "@/services/api"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { ArrowLeft } from "lucide-react"

interface ImportDetailsProps {
  fileId: number
  onBack?: () => void
}

export function ImportDetails({ fileId, onBack }: ImportDetailsProps) {
  const [file, setFile] = useState<ExcelFile | null>(null)
  const [selectedSheet, setSelectedSheet] = useState<ExcelSheet | null>(null)
  const [data, setData] = useState<Record<string, unknown>[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isDataLoading, setIsDataLoading] = useState(true)
  const [pagination, setPagination] = useState({
    currentPage: 1,
    pageSize: 25,
    totalItems: 0,
    totalPages: 0,
  })
  const [search, setSearch] = useState("")

  useEffect(() => {
    const fetchFile = async () => {
      setIsLoading(true)
      try {
        const response = await excelApi.getFile(fileId)
        if (response.success) {
          setFile(response.data)
          if (response.data.sheets && response.data.sheets.length > 0) {
            setSelectedSheet(response.data.sheets[0])
          }
        }
      } catch (error) {
        console.error("Failed to fetch file:", error)
      } finally {
        setIsLoading(false)
      }
    }

    fetchFile()
  }, [fileId])

  useEffect(() => {
    const fetchData = async () => {
      if (!selectedSheet) return

      setIsDataLoading(true)
      try {
        const response = await excelApi.getFileData(fileId, {
          page: pagination.currentPage,
          per_page: pagination.pageSize,
          search: search || undefined,
        })
        if (response.success) {
          setData(response.data)
          setPagination({
            currentPage: response.meta.current_page,
            pageSize: response.meta.per_page,
            totalItems: response.meta.total,
            totalPages: response.meta.last_page,
          })
        }
      } catch (error) {
        console.error("Failed to fetch data:", error)
      } finally {
        setIsDataLoading(false)
      }
    }

    fetchData()
  }, [selectedSheet, fileId, pagination.currentPage, pagination.pageSize, search])

  const handlePageChange = (page: number) => {
    setPagination((prev) => ({ ...prev, currentPage: page }))
  }

  const handlePageSizeChange = (size: number) => {
    setPagination((prev) => ({ ...prev, pageSize: size, currentPage: 1 }))
  }

  const handleSearchChange = (query: string) => {
    setSearch(query)
    setPagination((prev) => ({ ...prev, currentPage: 1 }))
  }

  const columns: ColumnDef<Record<string, unknown>, unknown>[] = useMemo(() => {
    if (data.length === 0) return []
    
    const firstRow = data[0]
    if (!firstRow || typeof firstRow !== "object") return []

    return Object.keys(firstRow).map((key) => ({
      accessorKey: key,
      header: key.replace(/_/g, " ").replace(/\b\w/g, (l) => l.toUpperCase()),
    }))
  }, [data])

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-gray-300 border-t-blue-600"></div>
      </div>
    )
  }

  if (!file) {
    return (
      <div className="text-center py-8">
        <p className="text-gray-500">File not found</p>
        <Button onClick={onBack} className="mt-4">
          Go Back
        </Button>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center space-x-4">
        <Button variant="ghost" onClick={onBack}>
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back
        </Button>
        <h2 className="text-2xl font-bold">{file.original_name}</h2>
        <Badge
          variant={
            file.status === "completed"
              ? "success"
              : file.status === "failed"
              ? "destructive"
              : file.status === "processing"
              ? "warning"
              : "secondary"
          }
        >
          {file.status}
        </Badge>
      </div>

      <div className="grid grid-cols-4 gap-4">
        <div className="bg-white rounded-lg shadow p-4">
          <p className="text-sm text-gray-500">Total Rows</p>
          <p className="text-2xl font-bold">{file.total_rows.toLocaleString()}</p>
        </div>
        <div className="bg-white rounded-lg shadow p-4">
          <p className="text-sm text-gray-500">Processed</p>
          <p className="text-2xl font-bold">{file.processed_rows.toLocaleString()}</p>
        </div>
        <div className="bg-white rounded-lg shadow p-4">
          <p className="text-sm text-gray-500">Errors</p>
          <p className="text-2xl font-bold text-red-600">{file.error_count}</p>
        </div>
        <div className="bg-white rounded-lg shadow p-4">
          <p className="text-sm text-gray-500">Sheets</p>
          <p className="text-2xl font-bold">{file.sheet_count}</p>
        </div>
      </div>

      {file.sheets && file.sheets.length > 0 && (
        <div className="bg-white rounded-lg shadow p-4">
          <h3 className="text-lg font-semibold mb-4">Sheets</h3>
          <div className="flex space-x-2">
            {file.sheets.map((sheet) => (
              <Button
                key={sheet.id}
                variant={selectedSheet?.id === sheet.id ? "default" : "outline"}
                onClick={() => setSelectedSheet(sheet)}
              >
                {sheet.sheet_name}
                <Badge variant="secondary" className="ml-2">
                  {sheet.row_count.toLocaleString()} rows
                </Badge>
              </Button>
            ))}
          </div>
        </div>
      )}

      <div className="bg-white rounded-lg shadow p-4">
        <h3 className="text-lg font-semibold mb-4">Data</h3>
        <DataTable
          columns={columns}
          data={data}
          searchKey="search"
          searchPlaceholder="Search data..."
          pagination={pagination}
          onPageChange={handlePageChange}
          onPageSizeChange={handlePageSizeChange}
          onSearchChange={handleSearchChange}
          isLoading={isDataLoading}
        />
      </div>
    </div>
  )
}
