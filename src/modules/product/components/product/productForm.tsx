import { useState, useEffect } from 'react'
import type { ProductUpdate } from '../../types/product'

interface ProductFormProps {
  initialData?: ProductUpdate | null
  onSubmit: (data: ProductUpdate) => void
  onCancel: () => void
}

const defaultValues: ProductUpdate = {
  name: '',
  price: 0,
  category: 'electronics',
  inStock: false,
  description: '',
}

export function ProductForm({ initialData, onSubmit, onCancel }: ProductFormProps) {
  const [values, setValues] = useState<ProductUpdate>(defaultValues)

  useEffect(() => {
    if (initialData) {
      setValues({ ...defaultValues, ...initialData })
    } else {
      setValues(defaultValues)
    }
  }, [initialData])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSubmit(values)
  }

  return (
    <form className="module-form" onSubmit={handleSubmit}>
            <label className="form-field">
              <span className="form-label">商品名称 *</span>
              <input
                type="text"
                value={values.name ?? ''}
                onChange={e => setValues(prev => ({ ...prev, name: e.target.value }))}
                placeholder="商品名称"
              />
            </label>
            <label className="form-field">
              <span className="form-label">价格 *</span>
              <input
                type="number"
                value={values.price ?? ''}
                onChange={e => setValues(prev => ({ ...prev, price: Number(e.target.value) }))}
                placeholder="价格"
              />
            </label>
            <label className="form-field">
              <span className="form-label">分类 *</span>
              <select
                value={values.category ?? 'electronics'}
                onChange={e => setValues(prev => ({ ...prev, category: e.target.value as ProductUpdate['category'] }))}
              >
            <option value="electronics">electronics</option>
            <option value="clothing">clothing</option>
            <option value="food">food</option>
            <option value="other">other</option>
              </select>
            </label>
            <label className="form-field">
              <span className="form-label">库存</span>
              <input
                type="checkbox"
                checked={!!values.inStock}
                onChange={e => setValues(prev => ({ ...prev, inStock: e.target.checked }))}
              />
            </label>
            <label className="form-field">
              <span className="form-label">描述</span>
              <input
                type="text"
                value={values.description ?? ''}
                onChange={e => setValues(prev => ({ ...prev, description: e.target.value }))}
                placeholder="描述"
              />
            </label>
      <div className="form-actions">
        <button type="submit" className="btn btn-primary">保存</button>
        <button type="button" className="btn btn-ghost" onClick={onCancel}>取消</button>
      </div>
    </form>
  )
}
