import type { Product } from '../../types/product'

interface ProductTableProps {
  items: Product[]
  onEdit: (item: Product) => void
  onDelete: (id: number) => void
}

export function ProductTable({ items, onEdit, onDelete }: ProductTableProps) {
  return (
    <table className="module-table">
      <thead>
        <tr>
          <th>ID</th>
          <th>商品名称</th>
          <th>价格</th>
          <th>分类</th>
          <th>库存</th>
          <th>描述</th>
          <th>创建时间</th>
          <th>操作</th>
        </tr>
      </thead>
      <tbody>
        {items.map(item => (
          <tr key={item.id}>
            <td>{item.id}</td>
          <td>{item.name}</td>
          <td>{item.price}</td>
          <td>{item.category}</td>
          <td>{item.inStock ? '是' : '否'}</td>
          <td>{String(item.description ?? '')}</td>
            <td>{item.createdAt}</td>
            <td className="table-actions">
              <button className="btn btn-ghost" onClick={() => onEdit(item)}>编辑</button>
              <button className="btn btn-danger" onClick={() => onDelete(item.id)}>删除</button>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}
