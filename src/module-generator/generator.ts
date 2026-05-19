import type { FieldDef, ModuleDef } from './types'

const toPascal = (name: string) => {
  return name
    .split(/[-_]/)
    .map(part => part.charAt(0).toUpperCase() + part.slice(1))
    .join('')
}

const toCamel = (name: string) => {
  return name
    .split(/[-_]/)
    .map((part, i) => (i === 0 ? part : part.charAt(0).toUpperCase() + part.slice(1)))
    .join('')
}

const toPlural = (name: string) => {
  if (name.endsWith('y')) return name.slice(0, -1) + 'ies'
  if (name.endsWith('s') || name.endsWith('x') || name.endsWith('z') || name.endsWith('ch') || name.endsWith('sh')) return name + 'es'
  return name + 's'
}

const getTsType = (field: FieldDef): string => {
  switch (field.type) {
    case 'number':
      return 'number'
    case 'boolean':
      return 'boolean'
    case 'date':
      return 'string'
    case 'enum':
      return field.enumValues ? field.enumValues.map(v => `'${v}'`).join(' | ') : 'string'
    default:
      return 'string'
  }
}



const getFormValue = (field: FieldDef): string => {
  if (field.type === 'boolean') return 'false'
  if (field.type === 'number') return '0'
  if (field.type === 'date') return "''"
  if (field.type === 'enum' && field.enumValues && field.enumValues.length > 0) return `'${field.enumValues[0]}'`
  return "''"
}

const getMockValue = (field: FieldDef, index: number): string => {
  if (field.type === 'boolean') return index % 2 === 0 ? 'true' : 'false'
  if (field.type === 'number') return String(index * 10 + 1)
  if (field.type === 'date') return `'2024-01-${String((index % 28) + 1).padStart(2, '0')}'`
  if (field.type === 'enum' && field.enumValues && field.enumValues.length > 0) {
    return `'${field.enumValues[index % field.enumValues.length]}'`
  }
  return `'${field.name}_${index + 1}'`
}

const generateTypes = (def: ModuleDef): string => {
  const modelName = toPascal(def.name)
  const fields = def.fields.map(f => {
    return `  ${f.name}: ${getTsType(f)}${f.required ? '' : ' | null'}`
  }).join('\n')

  return `export interface ${modelName} {
${fields}
  id: number
  createdAt: string
  updatedAt: string
}

export type ${modelName}Create = Omit<${modelName}, 'id' | 'createdAt' | 'updatedAt'>

export type ${modelName}Update = Partial<${modelName}Create>

export interface ${modelName}Query {
  page?: number
  pageSize?: number
  keyword?: string
}

export interface ${modelName}ListResponse {
  items: ${modelName}[]
  total: number
  page: number
  pageSize: number
}`
}

const generateService = (def: ModuleDef): string => {
  const modelName = toPascal(def.name)
  const pluralName = toPascal(toPlural(def.name))
  return `import type { ${modelName}, ${modelName}Create, ${modelName}Update, ${modelName}Query, ${modelName}ListResponse } from '../types/${def.name}'
import { mock${pluralName} } from '../mock/${def.name}'

const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms))

export const ${def.name}Service = {
  async list(query: ${modelName}Query = {}): Promise<${modelName}ListResponse> {
    await delay(300)
    const { page = 1, pageSize = 10, keyword = '' } = query
    let items = [...mock${pluralName}]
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

  async getById(id: number): Promise<${modelName} | undefined> {
    await delay(200)
    return mock${pluralName}.find(item => item.id === id)
  },

  async create(data: ${modelName}Create): Promise<${modelName}> {
    await delay(200)
    const newItem: ${modelName} = {
      ...data,
      id: mock${pluralName}.length + 1,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }
    mock${pluralName}.push(newItem)
    return newItem
  },

  async update(id: number, data: ${modelName}Update): Promise<${modelName} | undefined> {
    await delay(200)
    const index = mock${pluralName}.findIndex(item => item.id === id)
    if (index === -1) return undefined
    mock${pluralName}[index] = {
      ...mock${pluralName}[index],
      ...data,
      updatedAt: new Date().toISOString(),
    }
    return mock${pluralName}[index]
  },

  async remove(id: number): Promise<boolean> {
    await delay(200)
    const index = mock${pluralName}.findIndex(item => item.id === id)
    if (index === -1) return false
    mock${pluralName}.splice(index, 1)
    return true
  },
}`
}

const generateMock = (def: ModuleDef): string => {
  const modelName = toPascal(def.name)
  const pluralName = toPascal(toPlural(def.name))
  const rows = Array.from({ length: 5 }, (_, i) => {
    const fields = def.fields.map(f => `    ${f.name}: ${getMockValue(f, i)}`).join(',\n')
    return `  {
${fields},
    id: ${i + 1},
    createdAt: '2024-01-${String((i % 28) + 1).padStart(2, '0')}T00:00:00Z',
    updatedAt: '2024-01-${String((i % 28) + 1).padStart(2, '0')}T00:00:00Z',
  }`
  }).join(',\n')

  return `import type { ${modelName} } from '../types/${def.name}'

export const mock${pluralName}: ${modelName}[] = [
${rows},
]`
}

const generateHook = (def: ModuleDef): string => {
  const modelName = toPascal(def.name)
  return `import { useState, useCallback } from 'react'
import type { ${modelName}, ${modelName}Create, ${modelName}Update, ${modelName}Query } from '../types/${def.name}'
import { ${def.name}Service } from '../services/${def.name}'

export function use${modelName}() {
  const [items, setItems] = useState<${modelName}[]>([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(false)
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)

  const fetchList = useCallback(async (query?: ${modelName}Query) => {
    setLoading(true)
    try {
      const res = await ${def.name}Service.list({ page, pageSize, ...query })
      setItems(res.items)
      setTotal(res.total)
    } finally {
      setLoading(false)
    }
  }, [page, pageSize])

  const create = useCallback(async (data: ${modelName}Create) => {
    const item = await ${def.name}Service.create(data)
    setItems(prev => [item, ...prev])
    setTotal(prev => prev + 1)
    return item
  }, [])

  const update = useCallback(async (id: number, data: ${modelName}Update) => {
    const item = await ${def.name}Service.update(id, data)
    if (item) {
      setItems(prev => prev.map(i => (i.id === id ? item : i)))
    }
    return item
  }, [])

  const remove = useCallback(async (id: number) => {
    const ok = await ${def.name}Service.remove(id)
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

export function use${modelName}Detail(id: number | null) {
  const [item, setItem] = useState<${modelName} | null>(null)
  const [loading, setLoading] = useState(false)

  const fetchDetail = useCallback(async () => {
    if (!id) return
    setLoading(true)
    try {
      const res = await ${def.name}Service.getById(id)
      setItem(res ?? null)
    } finally {
      setLoading(false)
    }
  }, [id])

  return { item, loading, fetchDetail }
}`
}

const generateFormComponent = (def: ModuleDef): string => {
  const modelName = toPascal(def.name)
  const initialValues = def.fields.map(f => `  ${f.name}: ${getFormValue(f)}`).join(',\n')
  const renderFields = def.fields.map(f => {
    const valueExpr = `values.${f.name} ?? ''`
    const onChangeExpr = f.type === 'boolean'
      ? `e.target.checked`
      : f.type === 'number'
      ? `Number(e.target.value)`
      : `e.target.value`

    if (f.type === 'boolean') {
      return `            <label className="form-field">
              <span className="form-label">${f.label}${f.required ? ' *' : ''}</span>
              <input
                type="checkbox"
                checked={!!values.${f.name}}
                onChange={e => setValues(prev => ({ ...prev, ${f.name}: ${onChangeExpr} }))}
              />
            </label>`
    }
    if (f.type === 'enum' && f.enumValues) {
      const options = f.enumValues.map(v => `            <option value="${v}">${v}</option>`).join('\n')
      return `            <label className="form-field">
              <span className="form-label">${f.label}${f.required ? ' *' : ''}</span>
              <select
                value={${valueExpr}}
                onChange={e => setValues(prev => ({ ...prev, ${f.name}: ${onChangeExpr} }))}
              >
${options}
              </select>
            </label>`
    }
    return `            <label className="form-field">
              <span className="form-label">${f.label}${f.required ? ' *' : ''}</span>
              <input
                type="${f.type === 'number' ? 'number' : 'text'}"
                value={${valueExpr}}
                onChange={e => setValues(prev => ({ ...prev, ${f.name}: ${onChangeExpr} }))}
                placeholder="${f.label}"
              />
            </label>`
  }).join('\n')

  return `import { useState, useEffect } from 'react'
import type { ${modelName}Update } from '../../types/${def.name}'

interface ${modelName}FormProps {
  initialData?: ${modelName}Update | null
  onSubmit: (data: ${modelName}Update) => void
  onCancel: () => void
}

const defaultValues: ${modelName}Update = {
${initialValues},
}

export function ${modelName}Form({ initialData, onSubmit, onCancel }: ${modelName}FormProps) {
  const [values, setValues] = useState<${modelName}Update>(defaultValues)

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
${renderFields}
      <div className="form-actions">
        <button type="submit" className="btn btn-primary">保存</button>
        <button type="button" className="btn btn-ghost" onClick={onCancel}>取消</button>
      </div>
    </form>
  )
}`
}

const generateTableComponent = (def: ModuleDef): string => {
  const modelName = toPascal(def.name)
  const headers = def.fields.map(f => `        <th key="${f.name}">${f.label}</th>`).join('\n')
  const cells = def.fields.map(f => {
    if (f.type === 'boolean') return `          <td>{item.${f.name} ? '是' : '否'}</td>`
    return `          <td>{String(item.${f.name} ?? '')}</td>`
  }).join('\n')

  return `import type { ${modelName} } from '../../types/${def.name}'

interface ${modelName}TableProps {
  items: ${modelName}[]
  onEdit: (item: ${modelName}) => void
  onDelete: (id: number) => void
}

export function ${modelName}Table({ items, onEdit, onDelete }: ${modelName}TableProps) {
  return (
    <table className="module-table">
      <thead>
        <tr>
          <th>ID</th>
${headers}
          <th>创建时间</th>
          <th>操作</th>
        </tr>
      </thead>
      <tbody>
        {items.map(item => (
          <tr key={item.id}>
            <td>{item.id}</td>
${cells}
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
}`
}

const generatePage = (def: ModuleDef): string => {
  const modelName = toPascal(def.name)
  const pluralPascal = toPascal(toPlural(def.name))
  const camelName = toCamel(def.name)

  return `import { useEffect, useState } from 'react'
import { use${modelName} } from '../../hooks/${camelName}'
import { ${modelName}Table } from '../../components/${camelName}/${camelName}Table'
import { ${modelName}Form } from '../../components/${camelName}/${camelName}Form'
import type { ${modelName}, ${modelName}Create, ${modelName}Update } from '../../types/${camelName}'

export function ${pluralPascal}Page() {
  const { items, total, loading, page, pageSize, setPage, fetchList, create, update, remove } = use${modelName}()
  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState<${modelName} | null>(null)

  useEffect(() => {
    fetchList(),
  }, [fetchList])

  const handleCreate = () => {
    setEditing(null)
    setShowForm(true)
  }

  const handleEdit = (item: ${modelName}) => {
    setEditing(item)
    setShowForm(true)
  }

  const handleSubmit = async (data: ${modelName}Create | ${modelName}Update) => {
    if (editing) {
      await update(editing.id, data)
    } else {
      await create(data as ${modelName}Create)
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
        <h2>${pluralPascal}</h2>
        <button className="btn btn-primary" onClick={handleCreate}>新建</button>
      </div>

      {loading ? (
        <div className="loading">加载中...</div>
      ) : (
        <>
          <${modelName}Table items={items} onEdit={handleEdit} onDelete={handleDelete} />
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
            <${modelName}Form
              initialData={editing}
              onSubmit={handleSubmit}
              onCancel={() => setShowForm(false)}
            />
          </div>
        </div>
      )}
    </div>
  )
}`
}

export function generateModule(def: ModuleDef) {
  const camelName = toCamel(def.name)
  return {
    files: [
      {
        path: `src/modules/${camelName}/types/${camelName}.ts`,
        content: generateTypes(def),
      },
      {
        path: `src/modules/${camelName}/services/${camelName}.ts`,
        content: generateService(def),
      },
      {
        path: `src/modules/${camelName}/mock/${camelName}.ts`,
        content: generateMock(def),
      },
      {
        path: `src/modules/${camelName}/hooks/${camelName}.ts`,
        content: generateHook(def),
      },
      {
        path: `src/modules/${camelName}/components/${camelName}/${camelName}Form.tsx`,
        content: generateFormComponent(def),
      },
      {
        path: `src/modules/${camelName}/components/${camelName}/${camelName}Table.tsx`,
        content: generateTableComponent(def),
      },
      {
        path: `src/modules/${camelName}/pages/${toPascal(toPlural(def.name))}Page.tsx`,
        content: generatePage(def),
      },
    ],
  }
}
