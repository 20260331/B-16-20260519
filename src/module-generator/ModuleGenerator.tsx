import type { FieldDef, ModuleDef } from './types'
import { generateModule } from './generator'
import { Downloader } from './downloader'
import { useState } from 'react'

interface FieldEditorProps {
  field: FieldDef
  index: number
  onChange: (field: FieldDef) => void
  onRemove: () => void
}

function FieldEditor({ field, index, onChange, onRemove }: FieldEditorProps) {
  const update = <K extends keyof FieldDef>(key: K, value: FieldDef[K]) => {
    onChange({ ...field, [key]: value })
  }

  return (
    <div className="field-editor">
      <div className="field-editor-header">
        <span className="field-editor-index">#{index + 1}</span>
        <button className="btn btn-danger btn-sm" onClick={onRemove}>删除</button>
      </div>
      <div className="field-editor-grid">
        <input
          type="text"
          className="input"
          placeholder="字段名 (name)"
          value={field.name}
          onChange={e => update('name', e.target.value)}
        />
        <input
          type="text"
          className="input"
          placeholder="标签 (label)"
          value={field.label}
          onChange={e => update('label', e.target.value)}
        />
        <select
          className="input"
          value={field.type}
          onChange={e => update('type', e.target.value as FieldDef['type'])}
        >
          <option value="string">string</option>
          <option value="number">number</option>
          <option value="boolean">boolean</option>
          <option value="date">date</option>
          <option value="enum">enum</option>
        </select>
        <label className="checkbox-label">
          <input
            type="checkbox"
            checked={!!field.required}
            onChange={e => update('required', e.target.checked)}
          />
          必填
        </label>
        {field.type === 'enum' && (
          <input
            type="text"
            className="input"
            placeholder="枚举值 (逗号分隔)"
            value={field.enumValues?.join(', ') ?? ''}
            onChange={e => update('enumValues', e.target.value.split(',').map(s => s.trim()).filter(Boolean))}
          />
        )}
      </div>
    </div>
  )
}

interface ModuleGeneratorProps {
  onGenerated?: (files: { path: string; content: string }[]) => void
}

export function ModuleGenerator({ onGenerated }: ModuleGeneratorProps) {
  const [moduleName, setModuleName] = useState('user')
  const [fields, setFields] = useState<FieldDef[]>([
    { name: 'name', label: '姓名', type: 'string', required: true },
    { name: 'age', label: '年龄', type: 'number' },
    { name: 'role', label: '角色', type: 'enum', enumValues: ['admin', 'user', 'guest'] },
    { name: 'active', label: '启用', type: 'boolean' },
  ])
  const [generated, setGenerated] = useState<{ path: string; content: string }[] | null>(null)
  const [showPreview, setShowPreview] = useState<string | null>(null)
  const [toast, setToast] = useState<string | null>(null)

  const addField = () => {
    setFields(prev => [...prev, { name: '', label: '', type: 'string' }])
  }

  const updateField = (index: number, field: FieldDef) => {
    setFields(prev => prev.map((f, i) => (i === index ? field : f)))
  }

  const removeField = (index: number) => {
    setFields(prev => prev.filter((_, i) => i !== index))
  }

  const handleGenerate = () => {
    if (!moduleName.trim()) {
      showToast('请输入模块名')
      return
    }
    const validFields = fields.filter(f => f.name.trim())
    if (validFields.length === 0) {
      showToast('请至少添加一个字段')
      return
    }
    const def: ModuleDef = { name: moduleName.trim(), fields: validFields }
    const result = generateModule(def)
    setGenerated(result.files)
    onGenerated?.(result.files)
    showToast(`已生成 ${result.files.length} 个文件`)
  }

  const showToast = (msg: string) => {
    setToast(msg)
    setTimeout(() => setToast(null), 2000)
  }

  const downloadAll = () => {
    if (!generated) return
    new Downloader().downloadAsZip(generated)
  }

  return (
    <div className="module-generator">
      <div className="generator-section">
        <h3>模块定义</h3>
        <div className="form-row">
          <div className="form-group">
            <label>模块名</label>
            <input
              type="text"
              className="input"
              placeholder="如 user, product, order"
              value={moduleName}
              onChange={e => setModuleName(e.target.value)}
            />
          </div>
        </div>

        <div className="fields-header">
          <h4>字段定义</h4>
          <button className="btn btn-ghost btn-sm" onClick={addField}>+ 添加字段</button>
        </div>
        {fields.map((field, i) => (
          <FieldEditor
            key={i}
            field={field}
            index={i}
            onChange={f => updateField(i, f)}
            onRemove={() => removeField(i)}
          />
        ))}

        <div className="generator-actions">
          <button className="btn btn-primary" onClick={handleGenerate}>
            生成模块代码
          </button>
        </div>
      </div>

      {generated && (
        <div className="generator-result">
          <div className="result-header">
            <h3>生成结果 ({generated.length} 个文件)</h3>
            <button className="btn btn-ghost" onClick={downloadAll}>下载 ZIP</button>
          </div>
          <div className="file-list">
            {generated.map((file, i) => (
              <div key={i} className={`file-item ${showPreview === file.path ? 'active' : ''}`} onClick={() => setShowPreview(showPreview === file.path ? null : file.path)}>
                <span className="file-icon">{getFileIcon(file.path)}</span>
                <span className="file-path">{file.path}</span>
                <span className="file-size">{file.content.length} bytes</span>
              </div>
            ))}
          </div>

          {showPreview && (
            <div className="preview-panel">
              <div className="preview-header">
                <span>{showPreview}</span>
                <button className="btn btn-ghost btn-sm" onClick={() => navigator.clipboard.writeText(generated.find(f => f.path === showPreview)?.content ?? '')}>
                  复制
                </button>
              </div>
              <pre className="preview-code">
                <code>{generated.find(f => f.path === showPreview)?.content}</code>
              </pre>
            </div>
          )}
        </div>
      )}

      {toast && <div className="toast">{toast}</div>}
    </div>
  )
}

function getFileIcon(path: string) {
  if (path.endsWith('.ts')) return '⚙️'
  if (path.endsWith('.tsx')) return '📄'
  if (path.includes('types')) return '📐'
  if (path.includes('service')) return '🔧'
  if (path.includes('mock')) return '🎭'
  if (path.includes('hook')) return '🪝'
  if (path.includes('component')) return '🧩'
  if (path.includes('page')) return '📋'
  return '📎'
}
