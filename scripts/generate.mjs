import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'
import readline from 'readline'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
const PROJECT_ROOT = path.resolve(__dirname, '..')
const SRC_DIR = path.join(PROJECT_ROOT, 'src')

const FIELD_TYPE_MAP = {
  string: 'string',
  number: 'number',
  boolean: 'boolean',
  date: 'string',
  enum: 'string',
  text: 'string',
  email: 'string',
  url: 'string',
  phone: 'string',
}

function toPascalCase(str) {
  return str
    .replace(/[-_\s]+(.)?/g, (_, c) => (c ? c.toUpperCase() : ''))
    .replace(/^(.)/, (_, c) => c.toUpperCase())
}

function toCamelCase(str) {
  const pascal = toPascalCase(str)
  return pascal.replace(/^(.)/, (_, c) => c.toLowerCase())
}

function toKebabCase(str) {
  return str
    .replace(/([A-Z])/g, '-$1')
    .replace(/[-_\s]+/g, '-')
    .replace(/^-/, '')
    .toLowerCase()
}

function ensureDir(dirPath) {
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true })
  }
}

function writeFile(filePath, content) {
  ensureDir(path.dirname(filePath))
  fs.writeFileSync(filePath, content, 'utf-8')
  console.log(`  \u2713 Created: ${path.relative(PROJECT_ROOT, filePath)}`)
}

function parseFieldDefinitions(fieldsInput) {
  const fields = []
  for (const line of fieldsInput.split('\n')) {
    const trimmed = line.trim()
    if (!trimmed) continue
    const parts = trimmed.split(':').map((s) => s.trim())
    if (parts.length < 2) continue
    const name = parts[0]
    const type = parts[1].toLowerCase()
    const label = parts[2] || toPascalCase(name)
    const required = parts[3] !== 'optional'
    const flags = [parts[3], parts[4], parts[5]].filter(Boolean).map((s) => s.toLowerCase())
    const inTable = !flags.includes('notable')
    const inForm = !flags.includes('noform')
    fields.push({ name, type, label, required, inTable, inForm })
  }
  return fields
}

function generateTypes(moduleName, fields) {
  const pascal = toPascalCase(moduleName)
  const autoFields = ['id', 'createdAt', 'updatedAt']
  const fieldsTypeLines = fields
    .filter((f) => !autoFields.includes(f.name))
    .map((f) => `  ${f.name}${f.required ? '' : '?'}: ${FIELD_TYPE_MAP[f.type] || 'string'}`)
    .join('\n')
  const createFieldsLines = fields
    .filter((f) => !autoFields.includes(f.name))
    .map((f) => `  ${f.name}${f.required ? '' : '?'}: ${FIELD_TYPE_MAP[f.type] || 'string'}`)
    .join('\n')
  const updateFieldsLines = fields
    .filter((f) => !autoFields.includes(f.name))
    .map((f) => `  ${f.name}?: ${FIELD_TYPE_MAP[f.type] || 'string'}`)
    .join('\n')

  return `export interface ${pascal} {
  id: string
${fieldsTypeLines}
  createdAt: string
  updatedAt: string
}

export interface Create${pascal}Params {
${createFieldsLines}
}

export interface Update${pascal}Params {
${updateFieldsLines}
}

export interface ${pascal}ListParams {
  page?: number
  pageSize?: number
  keyword?: string
}

export interface ${pascal}ListResult {
  list: ${pascal}[]
  total: number
  page: number
  pageSize: number
}
`
}

function generateMock(moduleName, fields) {
  const pascal = toPascalCase(moduleName)
  const camel = toCamelCase(moduleName)
  const autoFields = ['id', 'createdAt', 'updatedAt']
  const userFields = fields.filter((f) => !autoFields.includes(f.name))
  const mockItemFields = userFields
    .map((f) => {
      switch (f.type) {
        case 'number':
          return `      ${f.name}: Math.floor(Math.random() * 1000),`
        case 'boolean':
          return `      ${f.name}: Math.random() > 0.5,`
        case 'date':
          return `      ${f.name}: new Date(Date.now() - Math.random() * 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],`
        case 'email':
          return `      ${f.name}: \`user\${i + 1}@example.com\`,`
        case 'phone':
          return `      ${f.name}: \`1\${String(Math.floor(Math.random() * 10)).padStart(1, '0')}\${String(Math.floor(Math.random() * 100000000)).padStart(8, '0')}\`,`
        case 'enum':
          return `      ${f.name}: ['active', 'inactive', 'pending'][Math.floor(Math.random() * 3)],`
        case 'url':
          return `      ${f.name}: \`https://example.com/item/\${i + 1}\`,`
        case 'text':
          return `      ${f.name}: \`This is a description text for item \${i + 1}. It contains more details.\`,`
        default:
          return `      ${f.name}: \`${pascal} \${i + 1}\`,`
      }
    })
    .join('\n')

  return `const MOCK_COUNT = 28

function generate${pascal}MockData() {
  const data = []
  for (let i = 0; i < MOCK_COUNT; i++) {
    data.push({
      id: String(i + 1),
${mockItemFields}
      createdAt: new Date(Date.now() - Math.random() * 365 * 24 * 60 * 60 * 1000).toISOString(),
      updatedAt: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000).toISOString(),
    })
  }
  return data
}

let mockData = generate${pascal}MockData()

let nextId = MOCK_COUNT + 1

export const ${camel}Mock = {
  getList(params) {
    const { page = 1, pageSize = 10, keyword = '' } = params
    let filtered = mockData
    if (keyword) {
      const kw = keyword.toLowerCase()
      filtered = mockData.filter((item) =>
        Object.values(item).some(
          (val) => typeof val === 'string' && val.toLowerCase().includes(kw)
        )
      )
    }
    const start = (page - 1) * pageSize
    const list = filtered.slice(start, start + pageSize)
    return Promise.resolve({
      list,
      total: filtered.length,
      page,
      pageSize,
    })
  },

  getById(id) {
    const item = mockData.find((d) => d.id === id)
    return Promise.resolve(item || null)
  },

  create(data) {
    const newItem = {
      ...data,
      id: String(nextId++),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }
    mockData.unshift(newItem)
    return Promise.resolve(newItem)
  },

  update(id, data) {
    const idx = mockData.findIndex((d) => d.id === id)
    if (idx === -1) return Promise.resolve(null)
    mockData[idx] = { ...mockData[idx], ...data, updatedAt: new Date().toISOString() }
    return Promise.resolve(mockData[idx])
  },

  remove(id) {
    const idx = mockData.findIndex((d) => d.id === id)
    if (idx === -1) return Promise.resolve(false)
    mockData.splice(idx, 1)
    return Promise.resolve(true)
  },
}
`
}

function generateService(moduleName, fields) {
  const pascal = toPascalCase(moduleName)
  const camel = toCamelCase(moduleName)
  return `import type { ${pascal}, Create${pascal}Params, Update${pascal}Params, ${pascal}ListParams, ${pascal}ListResult } from '@/modules/${camel}/types'
import { ${camel}Mock } from '@/modules/${camel}/mock'

const USE_MOCK = true

async function request(fn) {
  if (USE_MOCK) {
    await new Promise((r) => setTimeout(r, 300))
    return fn()
  }
  throw new Error('Real API not implemented. Set USE_MOCK=false and implement API calls.')
}

export const ${camel}Service = {
  getList(params: ${pascal}ListParams): Promise<${pascal}ListResult> {
    return request(() => ${camel}Mock.getList(params))
  },

  getById(id: string): Promise<${pascal} | null> {
    return request(() => ${camel}Mock.getById(id))
  },

  create(data: Create${pascal}Params): Promise<${pascal}> {
    return request(() => ${camel}Mock.create(data as Record<string, unknown>))
  },

  update(id: string, data: Update${pascal}Params): Promise<${pascal} | null> {
    return request(() => ${camel}Mock.update(id, data as Record<string, unknown>))
  },

  remove(id: string): Promise<boolean> {
    return request(() => ${camel}Mock.remove(id))
  },
}
`
}

function generateHooks(moduleName, fields) {
  const pascal = toPascalCase(moduleName)
  const camel = toCamelCase(moduleName)
  return `import { useState, useEffect, useCallback } from 'react'
import type { ${pascal}, Create${pascal}Params, Update${pascal}Params, ${pascal}ListParams, ${pascal}ListResult } from '@/modules/${camel}/types'
import { ${camel}Service } from '@/modules/${camel}/services'

export function use${pascal}List(initialParams?: ${pascal}ListParams) {
  const [result, setResult] = useState<${pascal}ListResult>({ list: [], total: 0, page: 1, pageSize: 10 })
  const [loading, setLoading] = useState(false)
  const [params, setParams] = useState<${pascal}ListParams>(initialParams || {})

  const fetchList = useCallback(async () => {
    setLoading(true)
    try {
      const data = await ${camel}Service.getList(params)
      setResult(data)
    } finally {
      setLoading(false)
    }
  }, [params])

  useEffect(() => {
    fetchList()
  }, [fetchList])

  const refresh = useCallback(() => {
    fetchList()
  }, [fetchList])

  const updateParams = useCallback((newParams: Partial<${pascal}ListParams>) => {
    setParams((prev) => ({ ...prev, ...newParams, page: newParams.page ?? 1 }))
  }, [])

  return { ...result, loading, params, updateParams, refresh }
}

export function use${pascal}Detail(id: string | null) {
  const [detail, setDetail] = useState<${pascal} | null>(null)
  const [loading, setLoading] = useState(false)

  const fetchDetail = useCallback(async () => {
    if (!id) { setDetail(null); return }
    setLoading(true)
    try {
      const data = await ${camel}Service.getById(id)
      setDetail(data)
    } finally {
      setLoading(false)
    }
  }, [id])

  useEffect(() => {
    fetchDetail()
  }, [fetchDetail])

  return { detail, loading, refresh: fetchDetail }
}

export function use${pascal}Mutation() {
  const [loading, setLoading] = useState(false)

  const create = useCallback(async (data: Create${pascal}Params) => {
    setLoading(true)
    try {
      return await ${camel}Service.create(data)
    } finally {
      setLoading(false)
    }
  }, [])

  const update = useCallback(async (id: string, data: Update${pascal}Params) => {
    setLoading(true)
    try {
      return await ${camel}Service.update(id, data)
    } finally {
      setLoading(false)
    }
  }, [])

  const remove = useCallback(async (id: string) => {
    setLoading(true)
    try {
      return await ${camel}Service.remove(id)
    } finally {
      setLoading(false)
    }
  }, [])

  return { create, update, remove, loading }
}
`
}

function generateTableComponent(moduleName, fields) {
  const pascal = toPascalCase(moduleName)
  const camel = toCamelCase(moduleName)
  const tableFields = fields.filter((f) => f.inTable)

  const tableHeaderCells = tableFields
    .map((f) => `          <th>${f.label}</th>`)
    .join('\n')

  const tableBodyCells = tableFields
    .map((f) => {
      if (f.type === 'boolean') {
        return `              <td>
                <span className={\`${camel}-badge \${item.${f.name} ? '${camel}-badge--active' : '${camel}-badge--inactive'}\`}>
                  {item.${f.name} ? 'Yes' : 'No'}
                </span>
              </td>`
      }
      if (f.type === 'date') {
        return `              <td>{item.${f.name}?.split('T')[0]}</td>`
      }
      return `              <td>{item.${f.name}}</td>`
    })
    .join('\n')

  return `import type { ${pascal} } from '@/modules/${camel}/types'
import './${pascal}Table.css'

interface ${pascal}TableProps {
  data: ${pascal}[]
  loading: boolean
  onEdit: (item: ${pascal}) => void
  onDelete: (item: ${pascal}) => void
}

export default function ${pascal}Table({ data, loading, onEdit, onDelete }: ${pascal}TableProps) {
  if (loading) {
    return <div className="${camel}-table-loading">Loading...</div>
  }

  if (data.length === 0) {
    return <div className="${camel}-table-empty">No data found</div>
  }

  return (
    <div className="${camel}-table-wrapper">
      <table className="${camel}-table">
        <thead>
          <tr>
${tableHeaderCells}
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {data.map((item) => (
            <tr key={item.id}>
${tableBodyCells}
              <td>
                <div className="${camel}-table-actions">
                  <button className="${camel}-btn ${camel}-btn--sm ${camel}-btn--primary" onClick={() => onEdit(item)}>Edit</button>
                  <button className="${camel}-btn ${camel}-btn--sm ${camel}-btn--danger" onClick={() => onDelete(item)}>Delete</button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
`
}

function generateTableCSS(moduleName) {
  const camel = toCamelCase(moduleName)
  return `.${camel}-table-wrapper {
  overflow-x: auto;
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.03);
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.05);
}

.${camel}-table {
  width: 100%;
  border-collapse: collapse;
}

.${camel}-table th,
.${camel}-table td {
  padding: 12px 16px;
  text-align: left;
  border-bottom: 1px solid rgba(255, 255, 255, 0.05);
  white-space: nowrap;
}

.${camel}-table th {
  font-size: 0.75rem;
  text-transform: uppercase;
  letter-spacing: 1px;
  color: #64748b;
  font-weight: 600;
  background: rgba(255, 255, 255, 0.02);
}

.${camel}-table tbody tr:hover {
  background: rgba(255, 255, 255, 0.03);
}

.${camel}-table-loading,
.${camel}-table-empty {
  text-align: center;
  padding: 3rem;
  color: #64748b;
}

.${camel}-table-actions {
  display: flex;
  gap: 8px;
}

.${camel}-badge {
  display: inline-block;
  padding: 2px 10px;
  border-radius: 9999px;
  font-size: 0.75rem;
  font-weight: 600;
}

.${camel}-badge--active {
  background: rgba(34, 197, 94, 0.15);
  color: #4ade80;
}

.${camel}-badge--inactive {
  background: rgba(239, 68, 68, 0.15);
  color: #f87171;
}
`
}

function generateFormComponent(moduleName, fields) {
  const pascal = toPascalCase(moduleName)
  const camel = toCamelCase(moduleName)
  const formFields = fields.filter((f) => f.inForm && f.name !== 'id' && f.name !== 'createdAt' && f.name !== 'updatedAt')

  const formFieldRenderers = formFields
    .map((f) => {
      if (f.type === 'boolean') {
        return `        <div className="${camel}-form-field">
          <label className="${camel}-form-label" htmlFor="${f.name}">${f.label}</label>
          <select className="${camel}-form-select" id="${f.name}" name="${f.name}" value={String(form.${f.name} ?? 'true')} onChange={handleChange}>
            <option value="true">Yes</option>
            <option value="false">No</option>
          </select>
        </div>`
      }
      if (f.type === 'enum') {
        return `        <div className="${camel}-form-field">
          <label className="${camel}-form-label" htmlFor="${f.name}">${f.label}</label>
          <select className="${camel}-form-select" id="${f.name}" name="${f.name}" value={form.${f.name} ?? ''} onChange={handleChange}>
            <option value="">Select...</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
            <option value="pending">Pending</option>
          </select>
        </div>`
      }
      if (f.type === 'text') {
        return `        <div className="${camel}-form-field">
          <label className="${camel}-form-label" htmlFor="${f.name}">${f.label}</label>
          <textarea className="${camel}-form-textarea" id="${f.name}" name="${f.name}" value={form.${f.name} ?? ''} onChange={handleChange} rows={3} />
        </div>`
      }
      if (f.type === 'number') {
        return `        <div className="${camel}-form-field">
          <label className="${camel}-form-label" htmlFor="${f.name}">${f.label}</label>
          <input className="${camel}-form-input" id="${f.name}" name="${f.name}" type="number" value={form.${f.name} ?? ''} onChange={handleChange} />
        </div>`
      }
      if (f.type === 'date') {
        return `        <div className="${camel}-form-field">
          <label className="${camel}-form-label" htmlFor="${f.name}">${f.label}</label>
          <input className="${camel}-form-input" id="${f.name}" name="${f.name}" type="date" value={form.${f.name} ?? ''} onChange={handleChange} />
        </div>`
      }
      return `        <div className="${camel}-form-field">
          <label className="${camel}-form-label" htmlFor="${f.name}">${f.label}</label>
          <input className="${camel}-form-input" id="${f.name}" name="${f.name}" type="${f.type === 'email' ? 'email' : f.type === 'url' ? 'url' : f.type === 'phone' ? 'tel' : 'text'}" value={form.${f.name} ?? ''} onChange={handleChange} />
        </div>`
    })
    .join('\n')

  const formInitLines = formFields
    .map((f) => `    ${f.name}: initialData?.${f.name} ?? ${f.type === 'boolean' ? 'true' : f.type === 'number' ? '0' : "''"}`)
    .join(',\n')

  return `import { useState } from 'react'
import type { ${pascal}, Create${pascal}Params, Update${pascal}Params } from '@/modules/${camel}/types'
import './${pascal}Form.css'

interface ${pascal}FormProps {
  initialData?: ${pascal} | null
  onSubmit: (data: Create${pascal}Params | Update${pascal}Params) => void
  onCancel: () => void
  loading?: boolean
}

export default function ${pascal}Form({ initialData, onSubmit, onCancel, loading }: ${pascal}FormProps) {
  const [form, setForm] = useState<Record<string, unknown>>({
${formInitLines},
  })

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setForm((prev) => ({
      ...prev,
      [name]: value,
    }))
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSubmit(form)
  }

  return (
    <form className="${camel}-form" onSubmit={handleSubmit}>
${formFieldRenderers}
      <div className="${camel}-form-actions">
        <button type="submit" className="${camel}-btn ${camel}-btn--primary" disabled={loading}>
          {loading ? 'Saving...' : initialData ? 'Update' : 'Create'}
        </button>
        <button type="button" className="${camel}-btn" onClick={onCancel}>Cancel</button>
      </div>
    </form>
  )
}
`
}

function generateFormCSS(moduleName) {
  const camel = toCamelCase(moduleName)
  return `.${camel}-form {
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding: 24px;
  background: rgba(255, 255, 255, 0.03);
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.05);
  border-radius: 12px;
}

.${camel}-form-field {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.${camel}-form-label {
  font-size: 0.8rem;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  color: #94a3b8;
  font-weight: 600;
}

.${camel}-form-input,
.${camel}-form-select,
.${camel}-form-textarea {
  padding: 10px 14px;
  border-radius: 8px;
  border: 1px solid rgba(255, 255, 255, 0.1);
  background: rgba(255, 255, 255, 0.05);
  color: #f1f5f9;
  font-size: 0.95rem;
  outline: none;
  transition: border-color 0.2s;
}

.${camel}-form-input:focus,
.${camel}-form-select:focus,
.${camel}-form-textarea:focus {
  border-color: #3b82f6;
}

.${camel}-form-textarea {
  resize: vertical;
}

.${camel}-form-actions {
  display: flex;
  gap: 12px;
  padding-top: 8px;
}
`
}

function generatePage(moduleName, fields) {
  const pascal = toPascalCase(moduleName)
  const camel = toCamelCase(moduleName)
  const kebab = toKebabCase(moduleName)
  return `import { useState, useCallback } from 'react'
import type { ${pascal}, Create${pascal}Params, Update${pascal}Params } from '@/modules/${camel}/types'
import { use${pascal}List, use${pascal}Mutation } from '@/modules/${camel}/hooks'
import ${pascal}Table from '@/modules/${camel}/components/${pascal}Table'
import ${pascal}Form from '@/modules/${camel}/components/${pascal}Form'
import './${pascal}Page.css'

type ModalMode = 'closed' | 'create' | 'edit'

export default function ${pascal}Page() {
  const { list, total, page, pageSize, loading, updateParams, refresh } = use${pascal}List()
  const { create, update, remove, loading: mutating } = use${pascal}Mutation()
  const [modalMode, setModalMode] = useState<ModalMode>('closed')
  const [editingItem, setEditingItem] = useState<${pascal} | null>(null)
  const [keyword, setKeyword] = useState('')

  const handleSearch = useCallback(() => {
    updateParams({ keyword, page: 1 })
  }, [keyword, updateParams])

  const handleCreate = useCallback(() => {
    setEditingItem(null)
    setModalMode('create')
  }, [])

  const handleEdit = useCallback((item: ${pascal}) => {
    setEditingItem(item)
    setModalMode('edit')
  }, [])

  const handleDelete = useCallback(async (item: ${pascal}) => {
    if (!window.confirm(\`Are you sure you want to delete this item?\`)) return
    await remove(item.id)
    refresh()
  }, [remove, refresh])

  const handleSubmit = useCallback(async (data: Create${pascal}Params | Update${pascal}Params) => {
    if (modalMode === 'create') {
      await create(data as Create${pascal}Params)
    } else if (modalMode === 'edit' && editingItem) {
      await update(editingItem.id, data as Update${pascal}Params)
    }
    setModalMode('closed')
    setEditingItem(null)
    refresh()
  }, [modalMode, editingItem, create, update, refresh])

  const handleCancel = useCallback(() => {
    setModalMode('closed')
    setEditingItem(null)
  }, [])

  const totalPages = Math.ceil(total / pageSize)

  return (
    <div className="${kebab}-page">
      <div className="${kebab}-page-header">
        <h1 className="${kebab}-page-title">${pascal} Management</h1>
        <div className="${kebab}-page-toolbar">
          <div className="${kebab}-page-search">
            <input
              className="${kebab}-page-search-input"
              placeholder="Search..."
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
            />
            <button className="${camel}-btn ${camel}-btn--primary" onClick={handleSearch}>Search</button>
          </div>
          <button className="${camel}-btn ${camel}-btn--primary" onClick={handleCreate}>+ New</button>
        </div>
      </div>

      <${pascal}Table data={list} loading={loading} onEdit={handleEdit} onDelete={handleDelete} />

      <div className="${kebab}-page-pagination">
        <span className="${kebab}-page-pagination-info">
          Total {total} items, Page {page}/{totalPages || 1}
        </span>
        <div className="${kebab}-page-pagination-btns">
          <button className="${camel}-btn ${camel}-btn--sm" disabled={page <= 1} onClick={() => updateParams({ page: page - 1 })}>Prev</button>
          <button className="${camel}-btn ${camel}-btn--sm" disabled={page >= totalPages} onClick={() => updateParams({ page: page + 1 })}>Next</button>
        </div>
      </div>

      {modalMode !== 'closed' && (
        <div className="${kebab}-page-modal-overlay" onClick={handleCancel}>
          <div className="${kebab}-page-modal" onClick={(e) => e.stopPropagation()}>
            <h2 className="${kebab}-page-modal-title">{modalMode === 'create' ? 'Create' : 'Edit'} ${pascal}</h2>
            <${pascal}Form initialData={editingItem} onSubmit={handleSubmit} onCancel={handleCancel} loading={mutating} />
          </div>
        </div>
      )}
    </div>
  )
}
`
}

function generatePageCSS(moduleName) {
  const camel = toCamelCase(moduleName)
  const kebab = toKebabCase(moduleName)
  return `.${kebab}-page {
  max-width: 1200px;
  width: 100%;
  margin: 0 auto;
  padding: 2rem;
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.${kebab}-page-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 1rem;
}

.${kebab}-page-title {
  font-size: 1.75rem;
  font-weight: 700;
  color: #f1f5f9;
  margin: 0;
}

.${kebab}-page-toolbar {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
}

.${kebab}-page-search {
  display: flex;
  gap: 8px;
}

.${kebab}-page-search-input {
  padding: 8px 14px;
  border-radius: 8px;
  border: 1px solid rgba(255, 255, 255, 0.1);
  background: rgba(255, 255, 255, 0.05);
  color: #f1f5f9;
  font-size: 0.9rem;
  outline: none;
  min-width: 200px;
}

.${kebab}-page-search-input:focus {
  border-color: #3b82f6;
}

.${kebab}-page-pagination {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 1rem;
}

.${kebab}-page-pagination-info {
  color: #94a3b8;
  font-size: 0.875rem;
}

.${kebab}-page-pagination-btns {
  display: flex;
  gap: 8px;
}

.${kebab}-page-modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.6);
  backdrop-filter: blur(4px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 100;
  animation: fadeIn 0.2s ease;
}

.${kebab}-page-modal {
  background: #1e293b;
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 16px;
  padding: 0;
  min-width: 480px;
  max-width: 90vw;
  max-height: 85vh;
  overflow-y: auto;
  animation: slideUp 0.3s ease;
}

.${kebab}-page-modal-title {
  font-size: 1.25rem;
  font-weight: 600;
  color: #f1f5f9;
  margin: 0;
  padding: 24px 24px 0;
}

.${kebab}-page-modal .${camel}-form {
  border: none;
  background: transparent;
  backdrop-filter: none;
}

.${camel}-btn {
  padding: 8px 18px;
  border-radius: 8px;
  border: 1px solid rgba(255, 255, 255, 0.1);
  background: rgba(255, 255, 255, 0.05);
  color: #e2e8f0;
  font-size: 0.9rem;
  cursor: pointer;
  transition: all 0.2s;
}

.${camel}-btn:hover {
  background: rgba(255, 255, 255, 0.1);
}

.${camel}-btn--sm {
  padding: 4px 12px;
  font-size: 0.8rem;
}

.${camel}-btn--primary {
  background: #3b82f6;
  border-color: #3b82f6;
  color: #fff;
}

.${camel}-btn--primary:hover {
  background: #2563eb;
}

.${camel}-btn--danger {
  background: rgba(239, 68, 68, 0.15);
  border-color: rgba(239, 68, 68, 0.3);
  color: #f87171;
}

.${camel}-btn--danger:hover {
  background: rgba(239, 68, 68, 0.25);
}

@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}

@keyframes slideUp {
  from { opacity: 0; transform: translateY(20px); }
  to { opacity: 1; transform: translateY(0); }
}
`
}

function generateIndex(moduleName) {
  const pascal = toPascalCase(moduleName)
  const camel = toCamelCase(moduleName)
  return `export { default as ${pascal}Page } from '@/modules/${camel}/pages/${pascal}Page'
export { use${pascal}List, use${pascal}Detail, use${pascal}Mutation } from '@/modules/${camel}/hooks'
export type { ${pascal}, Create${pascal}Params, Update${pascal}Params, ${pascal}ListParams, ${pascal}ListResult } from '@/modules/${camel}/types'
`
}

function generateModule(moduleName, fields) {
  const pascal = toPascalCase(moduleName)
  const camel = toCamelCase(moduleName)
  const moduleDir = path.join(SRC_DIR, 'modules', camel)

  console.log(`\n\u{1F680} Generating module: ${pascal} (${camel})`)
  console.log(`   Directory: src/modules/${camel}/\n`)

  writeFile(path.join(moduleDir, 'types', 'index.ts'), generateTypes(moduleName, fields))
  writeFile(path.join(moduleDir, 'mock', 'index.ts'), generateMock(moduleName, fields))
  writeFile(path.join(moduleDir, 'services', 'index.ts'), generateService(moduleName, fields))
  writeFile(path.join(moduleDir, 'hooks', 'index.ts'), generateHooks(moduleName, fields))
  writeFile(path.join(moduleDir, 'components', `${pascal}Table.tsx`), generateTableComponent(moduleName, fields))
  writeFile(path.join(moduleDir, 'components', `${pascal}Table.css`), generateTableCSS(moduleName))
  writeFile(path.join(moduleDir, 'components', `${pascal}Form.tsx`), generateFormComponent(moduleName, fields))
  writeFile(path.join(moduleDir, 'components', `${pascal}Form.css`), generateFormCSS(moduleName))
  writeFile(path.join(moduleDir, 'pages', `${pascal}Page.tsx`), generatePage(moduleName, fields))
  writeFile(path.join(moduleDir, 'pages', `${pascal}Page.css`), generatePageCSS(moduleName))
  writeFile(path.join(moduleDir, 'index.ts'), generateIndex(moduleName))

  console.log(`\n\u2705 Module "${pascal}" generated successfully!\n`)
  console.log(`   Import page:   import { ${pascal}Page } from '@/modules/${camel}'`)
  console.log(`   Import hooks:  import { use${pascal}List, use${pascal}Detail, use${pascal}Mutation } from '@/modules/${camel}'`)
  console.log(`   Import types:  import type { ${pascal} } from '@/modules/${camel}'`)
  console.log()
}

function printHelp() {
  console.log(`
\u2554\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2557
\u2551              Business Module Generator                       \u2551
\u255A\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u255D

Usage:
  node scripts/generate.mjs --module <name> --fields <definitions>
  node scripts/generate.mjs --config <path-to-json>

Options:
  --module <name>       Module name (e.g. "user", "product-order")
  --fields <defs>       Field definitions, semicolon-separated
                        Format: fieldName:type:label[:flags]
                        Types: string, number, boolean, date, enum, text, email, url, phone
                        Flags: optional | notable | noform
                        Example: "name:string:Name;age:number:Age:optional;email:email:Email"
  --config <path>       Path to a JSON config file
  --help                Show this help

Config file format (JSON):
  {
    "module": "user",
    "fields": [
      { "name": "name", "type": "string", "label": "Name", "required": true },
      { "name": "email", "type": "email", "label": "Email", "required": true },
      { "name": "age", "type": "number", "label": "Age", "required": false }
    ]
  }

Generated structure:
  src/modules/<name>/
  \u251C\u2500\u2500 types/index.ts          # TypeScript interfaces
  \u251C\u2500\u2500 mock/index.ts           # Mock data generator
  \u251C\u2500\u2500 services/index.ts       # Service layer (API abstraction)
  \u251C\u2500\u2500 hooks/index.ts          # React hooks (useList, useDetail, useMutation)
  \u251C\u2500\u2500 components/
  \u2502   \u251C\u2500\u2500 <Name>Table.tsx     # Table component
  \u2502   \u251C\u2500\u2500 <Name>Table.css
  \u2502   \u251C\u2500\u2500 <Name>Form.tsx      # Form component
  \u2502   \u2514\u2500\u2500 <Name>Form.css
  \u251C\u2500\u2500 pages/
  \u2502   \u251C\u2500\u2500 <Name>Page.tsx      # Page component
  \u2502   \u2514\u2500\u2500 <Name>Page.css
  \u2514\u2500\u2500 index.ts                # Public exports
`)
}

function parseArgs() {
  const args = process.argv.slice(2)
  const result = {}
  for (let i = 0; i < args.length; i++) {
    if (args[i].startsWith('--')) {
      const key = args[i].slice(2)
      const value = args[i + 1]
      if (value && !value.startsWith('--')) {
        result[key] = value
        i++
      }
    }
  }
  return result
}

async function interactiveMode() {
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout })
  const question = (prompt) => new Promise((resolve) => rl.question(prompt, resolve))

  console.log('\n\u{1F527} Business Module Generator - Interactive Mode\n')

  const moduleName = (await question('Module name (e.g. "user", "product-order"): ')).trim()
  if (!moduleName) {
    console.error('Module name is required.')
    rl.close()
    process.exit(1)
  }

  console.log('\nDefine fields (one per line), empty line to finish:')
  console.log('Format: fieldName:type:label[:optional|notable|noform]')
  console.log('Types: string, number, boolean, date, enum, text, email, url, phone')
  console.log('Example: name:string:Name')
  console.log('Example: age:number:Age:optional')
  console.log()

  const fieldLines = []
  while (true) {
    const line = (await question(`Field #${fieldLines.length + 1} (or empty to finish): `)).trim()
    if (!line) break
    fieldLines.push(line)
  }

  rl.close()

  if (fieldLines.length === 0) {
    console.error('At least one field is required.')
    process.exit(1)
  }

  const fields = parseFieldDefinitions(fieldLines.join('\n'))
  generateModule(moduleName, fields)
}

function main() {
  const args = parseArgs()

  if (args.help) {
    printHelp()
    return
  }

  if (args.config) {
    const configPath = path.resolve(args.config)
    if (!fs.existsSync(configPath)) {
      console.error(`Config file not found: ${configPath}`)
      process.exit(1)
    }
    const config = JSON.parse(fs.readFileSync(configPath, 'utf-8'))
    if (!config.module || !config.fields?.length) {
      console.error('Config must have "module" and "fields" array.')
      process.exit(1)
    }
    const fields = config.fields.map((f) => ({
      name: f.name,
      type: f.type.toLowerCase(),
      label: f.label || toPascalCase(f.name),
      required: f.required !== false,
      inTable: f.inTable !== false,
      inForm: f.inForm !== false,
    }))
    generateModule(config.module, fields)
    return
  }

  if (args.module && args.fields) {
    const moduleName = args.module
    const fieldsInput = args.fields.replace(/;/g, '\n')
    const fields = parseFieldDefinitions(fieldsInput)
    if (fields.length === 0) {
      console.error('No valid fields parsed. Use format: name:type:label[:flags]')
      process.exit(1)
    }
    generateModule(moduleName, fields)
    return
  }

  interactiveMode()
}

main()
