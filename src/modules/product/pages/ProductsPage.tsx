import { useEffect, useState } from 'react'
import { useProduct } from '@/modules/product/hooks/product'
import { ProductTable } from '@/modules/product/components/product/productTable'
import { ProductForm } from '@/modules/product/components/product/productForm'
import type { Product, ProductCreate, ProductUpdate } from '@/modules/product/types/product'

export function ProductsPage() {
  const { items, total, loading, page, pageSize, setPage, fetchList, create, update, remove } = useProduct()
  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState<Product | null>(null)

  useEffect(() => {
    fetchList()
  }, [fetchList])

  const handleCreate = () => {
    setEditing(null)
    setShowForm(true)
  }

  const handleEdit = (item: Product) => {
    setEditing(item)
    setShowForm(true)
  }

  const handleSubmit = async (data: ProductCreate | ProductUpdate) => {
    if (editing) {
      await update(editing.id, data)
    } else {
      await create(data as ProductCreate)
    }
    setShowForm(false)
    fetchList({ page })
  }

  const handleDelete = async (id: number) => {
    if (confirm('确定删除？')) {
      await remove(id)
      fetchList({ page })
    }
  }

  return (
    <div className="module-page">
      <div className="module-page-header">
        <h2>商品管理</h2>
        <button className="btn btn-primary" onClick={handleCreate}>新建</button>
      </div>

      {loading ? (
        <div className="loading">加载中...</div>
      ) : (
        <>
          <ProductTable items={items} onEdit={handleEdit} onDelete={handleDelete} />
          <div className="module-page-footer">
            <span>共 {total} 条</span>
            <button
              className="btn btn-ghost"
              disabled={page <= 1}
              onClick={() => {
                setPage(page - 1)
                fetchList({ page: page - 1 })
              }}
            >
              上一页
            </button>
            <span>{page}</span>
            <button
              className="btn btn-ghost"
              disabled={items.length < pageSize}
              onClick={() => {
                setPage(page + 1)
                fetchList({ page: page + 1 })
              }}
            >
              下一页
            </button>
          </div>
        </>
      )}

      {showForm && (
        <div className="modal-overlay" onClick={() => setShowForm(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h3>{editing ? '编辑' : '新建'}</h3>
            <ProductForm
              initialData={editing}
              onSubmit={handleSubmit}
              onCancel={() => setShowForm(false)}
            />
          </div>
        </div>
      )}
    </div>
  )
}
