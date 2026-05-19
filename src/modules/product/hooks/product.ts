import { useState, useCallback } from 'react'
import type { Product, ProductCreate, ProductUpdate, ProductQuery } from '../types/product'
import { productService } from '../services/product'

export function useProduct() {
  const [items, setItems] = useState<Product[]>([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(false)
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)

  const fetchList = useCallback(async (query?: ProductQuery) => {
    setLoading(true)
    try {
      const res = await productService.list({ page, pageSize, ...query })
      setItems(res.items)
      setTotal(res.total)
    } finally {
      setLoading(false)
    }
  }, [page, pageSize])

  const create = useCallback(async (data: ProductCreate) => {
    const item = await productService.create(data)
    setItems(prev => [item, ...prev])
    setTotal(prev => prev + 1)
    return item
  }, [])

  const update = useCallback(async (id: number, data: ProductUpdate) => {
    const item = await productService.update(id, data)
    if (item) {
      setItems(prev => prev.map(i => (i.id === id ? item : i)))
    }
    return item
  }, [])

  const remove = useCallback(async (id: number) => {
    const ok = await productService.remove(id)
    if (ok) {
      setItems(prev => prev.filter(i => i.id !== id))
      setTotal(prev => prev - 1)
    }
    return ok
  }, [])

  return {
    items,
    total,
    loading,
    page,
    pageSize,
    setPage,
    setPageSize,
    fetchList,
    create,
    update,
    remove,
  }
}

export function useProductDetail(id: number | null) {
  const [item, setItem] = useState<Product | null>(null)
  const [loading, setLoading] = useState(false)

  const fetchDetail = useCallback(async () => {
    if (!id) return
    setLoading(true)
    try {
      const res = await productService.getById(id)
      setItem(res ?? null)
    } finally {
      setLoading(false)
    }
  }, [id])

  return { item, loading, fetchDetail }
}
