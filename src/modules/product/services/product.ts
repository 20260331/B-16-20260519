import type { Product, ProductCreate, ProductUpdate, ProductQuery, ProductListResponse } from '../types/product'
import { mockProducts } from '../mock/product'

const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms))

export const productService = {
  async list(query: ProductQuery = {}): Promise<ProductListResponse> {
    await delay(300)
    const { page = 1, pageSize = 10, keyword = '' } = query
    let items = [...mockProducts]
    if (keyword) {
      items = items.filter(item =>
        Object.values(item).some(v => String(v).includes(keyword))
      )
    }
    const total = items.length
    const start = (page - 1) * pageSize
    return {
      items: items.slice(start, start + pageSize),
      total,
      page,
      pageSize,
    }
  },

  async getById(id: number): Promise<Product | undefined> {
    await delay(200)
    return mockProducts.find(item => item.id === id)
  },

  async create(data: ProductCreate): Promise<Product> {
    await delay(200)
    const newItem: Product = {
      ...data,
      id: mockProducts.length + 1,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }
    mockProducts.push(newItem)
    return newItem
  },

  async update(id: number, data: ProductUpdate): Promise<Product | undefined> {
    await delay(200)
    const index = mockProducts.findIndex(item => item.id === id)
    if (index === -1) return undefined
    mockProducts[index] = {
      ...mockProducts[index],
      ...data,
      updatedAt: new Date().toISOString(),
    }
    return mockProducts[index]
  },

  async remove(id: number): Promise<boolean> {
    await delay(200)
    const index = mockProducts.findIndex(item => item.id === id)
    if (index === -1) return false
    mockProducts.splice(index, 1)
    return true
  },
}
