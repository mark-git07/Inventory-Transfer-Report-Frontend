import { useState, useEffect, useMemo } from "react"
import { ColumnDef } from "@tanstack/react-table"
import { format } from "date-fns"
import { DataTable } from "@/components/ui/data-table"
import { excelApi, ExcelFile } from "@/services/api"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Eye, Trash2 } from "lucide-react"

interface FileListProps {
  onViewDetails?: (id: number) => void
}

export function FileList({ onViewDetails }: FileListProps) {
  const [files, setFiles] = useState<ExcelFile[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [pagination, setPagination] = useState({
    currentPage: 1,
    pageSize: 25,
    totalItems: 0,
    totalPages: 0,
  })
  const [search, setSearch] = useState("")

  const fetchFiles = async (page: number, perPage: number) => {
    setIsLoading(true)
    try {
      const response = await excelApi.getFiles(page, perPage)
      if (response.success) {
        setFiles(response.data)
        setPagination({
          currentPage: response.meta.current_page,
          pageSize: response.meta.per_page,
          totalItems: response.meta.total,
          totalPages: response.meta.last_page,
        })
      }
    } catch (error) {
      console.error("Failed to fetch files:", error)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchFiles(pagination.currentPage, pagination.pageSize)
  }, [])

  const handlePageChange = (page: number) => {
    fetchFiles(page, pagination.pageSize)
  }

  const handlePageSizeChange = (size: number) => {
    fetchFiles(1, size)
  }

  const handleSearchChange = (query: string) => {
    setSearch(query)
  }

  const handleDelete = async (id: number) => {
    if (window.confirm("Are you sure you want to delete this import?")) {
      try {
        await excelApi.deleteFile(id)
        fetchFiles(pagination.currentPage, pagination.pageSize)
      } catch (error) {
        console.error("Failed to delete file:", error)
      }
    }
  }

  const columns: ColumnDef<ExcelFile, unknown>[] = useMemo(
    () => [
      {
        accessorKey: "original_name",
        header: "File Name",
      },
      {
        accessorKey: "sheet_count",
        header: "Sheets",
      },
      {
        accessorKey: "status",
        header: "Status",
        cell: ({ row }) => {
          const status = row.getValue("status") as string
          const variant =
            status === "completed"
              ? "success"
              : status === "failed"
              ? "destructive"
              : status === "processing"
              ? "warning"
              : "secondary"
          return <Badge variant={variant}>{status}</Badge>
        },
      },
      {
        accessorKey: "total_rows",
        header: "Total Rows",
      },
      {
        accessorKey: "processed_rows",
        header: "Processed",
      },
      {
        accessorKey: "created_at",
        header: "Created At",
        cell: ({ row }) => {
          const date = new Date(row.getValue("created_at"))
          return format(date, "MMM dd, yyyy HH:mm")
        },
      },
      {
        id: "actions",
        header: "Actions",
        cell: ({ row }) => {
          const file = row.original
          return (
            <div className="flex space-x-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => onViewDetails?.(file.id)}
              >
                <Eye className="h-4 w-4" />
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => handleDelete(file.id)}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          )
        },
      },
    ],
    [onViewDetails]
  )

  const filteredFiles = useMemo(() => {
    if (!search) return files
    return files.filter((file) =>
      file.original_name.toLowerCase().includes(search.toLowerCase())
    )
  }, [files, search])

  return (
    <DataTable
      columns={columns}
      data={filteredFiles}
      searchKey="original_name"
      searchPlaceholder="Search files..."
      pagination={pagination}
      onPageChange={handlePageChange}
      onPageSizeChange={handlePageSizeChange}
      onSearchChange={handleSearchChange}
      isLoading={isLoading}
    />
  )
}
