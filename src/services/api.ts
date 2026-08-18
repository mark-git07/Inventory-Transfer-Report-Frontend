import axios from 'axios'

const api = axios.create({
  baseURL: '/api/v1',
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
})

export interface ExcelFile {
  id: number
  filename: string
  original_name: string
  disk_path: string
  sheet_count: number
  status: 'pending' | 'processing' | 'completed' | 'failed'
  total_rows: number
  processed_rows: number
  error_count: number
  errors: Record<string, unknown>[] | null
  user_id: number | null
  created_at: string
  updated_at: string
  sheets?: ExcelSheet[]
}

export interface ExcelSheet {
  id: number
  excel_file_id: number
  sheet_name: string
  sheet_index: number
  row_count: number
  status: 'pending' | 'processing' | 'completed' | 'failed'
  errors: Record<string, unknown> | null
  created_at: string
  updated_at: string
}

export interface PaginatedResponse<T> {
  success: boolean
  data: T[]
  meta: {
    current_page: number
    per_page: number
    total: number
    last_page: number
  }
}

export interface ApiResponse<T> {
  success: boolean
  data: T
  message?: string
}

export const excelApi = {
  upload: async (file: File): Promise<ApiResponse<{ id: number; original_name: string; status: string }>> => {
    const formData = new FormData()
    formData.append('excel_file', file)

    const response = await api.post('/excel/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    })

    return response.data
  },

  getFiles: async (page: number = 1, perPage: number = 25): Promise<PaginatedResponse<ExcelFile>> => {
    const response = await api.get('/excel/files', {
      params: { page, per_page: perPage },
    })

    return response.data
  },

  getFile: async (id: number): Promise<ApiResponse<ExcelFile>> => {
    const response = await api.get(`/excel/files/${id}`)

    return response.data
  },

  getFileData: async (
    id: number,
    params: {
      page?: number
      per_page?: number
      search?: string
      sort_column?: string
      sort_direction?: 'asc' | 'desc'
    } = {}
  ): Promise<PaginatedResponse<Record<string, unknown>>> => {
    const response = await api.get(`/excel/files/${id}/data`, { params })

    return response.data
  },

  deleteFile: async (id: number): Promise<ApiResponse<null>> => {
    const response = await api.delete(`/excel/files/${id}`)

    return response.data
  },
}

export default api
