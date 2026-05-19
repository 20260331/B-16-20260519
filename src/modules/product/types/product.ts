export interface Product {
  id: number
  name: string
  price: number
  category: 'electronics' | 'clothing' | 'food' | 'other'
  inStock: boolean
  description: string | null
  createdAt: string
  updatedAt: string
}

export type ProductCreate = Omit<Product, 'id' | 'createdAt' | 'updatedAt'>

export type ProductUpdate = Partial<ProductCreate>

export interface ProductQuery {
  page?: number
  pageSize?: number
  keyword?: string
}

export interface ProductListResponse {
  items: Product[]
  total: number
  page: number
  pageSize: number
}
