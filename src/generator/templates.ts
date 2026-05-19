import type { ModuleConfig, FieldDefinition } from './types';

const toPascalCase = (str: string): string => {
  return str.charAt(0).toUpperCase() + str.slice(1);
};

const toCamelCase = (str: string): string => {
  return str.charAt(0).toLowerCase() + str.slice(1);
};

const getTypeScriptType = (type: string): string => {
  switch (type) {
    case 'string': return 'string';
    case 'number': return 'number';
    case 'boolean': return 'boolean';
    case 'date': return 'Date';
    case 'array': return 'any[]';
    case 'object': return 'Record<string, any>';
    default: return 'string';
  }
};

export const generateTypes = (config: ModuleConfig): string => {
  const { moduleName, fields } = config;
  const pascalName = toPascalCase(moduleName);

  const interfaceFields = fields.map(field => {
    const required = field.required ? '' : '?';
    return `  ${field.name}${required}: ${getTypeScriptType(field.type)};`;
  }).join('\n');

  return `export interface ${pascalName} {
  id: string;
${interfaceFields}
  createdAt: Date;
  updatedAt: Date;
}

export interface Create${pascalName}Request {
${fields.filter(f => f.required).map(f => `  ${f.name}: ${getTypeScriptType(f.type)};`).join('\n')}
${fields.filter(f => !f.required).map(f => `  ${f.name}?: ${getTypeScriptType(f.type)};`).join('\n')}
}

export interface Update${pascalName}Request {
  id: string;
${fields.map(f => `  ${f.name}?: ${getTypeScriptType(f.type)};`).join('\n')}
}

export interface ${pascalName}QueryParams {
  page?: number;
  pageSize?: number;
  keyword?: string;
}

export interface ${pascalName}ListResponse {
  list: ${pascalName}[];
  total: number;
  page: number;
  pageSize: number;
}
`;
};

export const generateService = (config: ModuleConfig): string => {
  const { moduleName } = config;
  const pascalName = toPascalCase(moduleName);
  const camelName = toCamelCase(moduleName);

  return `import type {
  ${pascalName},
  Create${pascalName}Request,
  Update${pascalName}Request,
  ${pascalName}QueryParams,
  ${pascalName}ListResponse,
} from '../types/${moduleName}';

const API_BASE = '/api/${camelName}';

export const ${camelName}Service = {
  async list(params: ${pascalName}QueryParams): Promise<${pascalName}ListResponse> {
    const query = new URLSearchParams(params as Record<string, string>);
    const response = await fetch(\`\${API_BASE}?\${query.toString()}\`);
    return response.json();
  },

  async getById(id: string): Promise<${pascalName}> {
    const response = await fetch(\`\${API_BASE}/\${id}\`);
    return response.json();
  },

  async create(data: Create${pascalName}Request): Promise<${pascalName}> {
    const response = await fetch(API_BASE, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    return response.json();
  },

  async update(data: Update${pascalName}Request): Promise<${pascalName}> {
    const response = await fetch(\`\${API_BASE}/\${data.id}\`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    return response.json();
  },

  async delete(id: string): Promise<void> {
    await fetch(\`\${API_BASE}/\${id}\`, {
      method: 'DELETE',
    });
  },
};
`;
};

export const generateMock = (config: ModuleConfig): string => {
  const { moduleName, fields } = config;
  const pascalName = toPascalCase(moduleName);
  const camelName = toCamelCase(moduleName);

  const generateMockData = (fields: FieldDefinition[]) => {
    return fields.map(field => {
      let mockValue: string;
      switch (field.type) {
        case 'string':
          mockValue = `'mock ${field.name}'`;
          break;
        case 'number':
          mockValue = Math.floor(Math.random() * 100).toString();
          break;
        case 'boolean':
          mockValue = 'true';
          break;
        case 'date':
          mockValue = 'new Date()';
          break;
        case 'array':
          mockValue = '[]';
          break;
        case 'object':
          mockValue = '{}';
          break;
        default:
          mockValue = "''";
      }
      return `      ${field.name}: ${mockValue},`;
    }).join('\n');
  };

  const mockFields = generateMockData(fields);

  return `import type { ${pascalName}, Create${pascalName}Request, Update${pascalName}Request } from '../types/${moduleName}';

let mockData: ${pascalName}[] = [
  {
    id: '1',
${mockFields}
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-01'),
  },
  {
    id: '2',
${mockFields}
    createdAt: new Date('2024-01-02'),
    updatedAt: new Date('2024-01-02'),
  },
  {
    id: '3',
${mockFields}
    createdAt: new Date('2024-01-03'),
    updatedAt: new Date('2024-01-03'),
  },
];

let nextId = 4;

export const ${camelName}MockService = {
  async list() {
    await new Promise(resolve => setTimeout(resolve, 300));
    return {
      list: [...mockData],
      total: mockData.length,
      page: 1,
      pageSize: 10,
    };
  },

  async getById(id: string) {
    await new Promise(resolve => setTimeout(resolve, 200));
    const item = mockData.find(d => d.id === id);
    if (!item) throw new Error('Not found');
    return item;
  },

  async create(data: Create${pascalName}Request) {
    await new Promise(resolve => setTimeout(resolve, 300));
    const newItem: ${pascalName} = {
      id: String(nextId++),
      ...data,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    mockData.push(newItem);
    return newItem;
  },

  async update(data: Update${pascalName}Request) {
    await new Promise(resolve => setTimeout(resolve, 300));
    const index = mockData.findIndex(d => d.id === data.id);
    if (index === -1) throw new Error('Not found');
    mockData[index] = { ...mockData[index], ...data, updatedAt: new Date() };
    return mockData[index];
  },

  async delete(id: string) {
    await new Promise(resolve => setTimeout(resolve, 200));
    const index = mockData.findIndex(d => d.id === id);
    if (index === -1) throw new Error('Not found');
    mockData.splice(index, 1);
  },
};
`;
};

export const generateHooks = (config: ModuleConfig): string => {
  const { moduleName } = config;
  const pascalName = toPascalCase(moduleName);
  const camelName = toCamelCase(moduleName);

  return `import { useState, useCallback, useEffect } from 'react';
import type {
  ${pascalName},
  Create${pascalName}Request,
  Update${pascalName}Request,
  ${pascalName}QueryParams,
} from '../types/${moduleName}';
import { ${camelName}MockService } from '../mock/${moduleName}';

export const use${pascalName}List = (params?: ${pascalName}QueryParams) => {
  const [data, setData] = useState<${pascalName}[]>([]);
  const [loading, setLoading] = useState(false);
  const [total, setTotal] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const fetchList = useCallback(async () => {
    try {
      setLoading(true);
      const result = await ${camelName}MockService.list();
      setData(result.list);
      setTotal(result.total);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchList();
  }, [fetchList]);

  return { data, loading, total, error, refresh: fetchList };
};

export const use${pascalName}Detail = (id: string) => {
  const [data, setData] = useState<${pascalName} | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    const fetchDetail = async () => {
      try {
        setLoading(true);
        const result = await ${camelName}MockService.getById(id);
        setData(result);
        setError(null);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to fetch');
      } finally {
        setLoading(false);
      }
    };
    fetchDetail();
  }, [id]);

  return { data, loading, error };
};

export const use${pascalName}Actions = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const create = useCallback(async (data: Create${pascalName}Request) => {
    try {
      setLoading(true);
      const result = await ${camelName}MockService.create(data);
      setError(null);
      return result;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create');
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const update = useCallback(async (data: Update${pascalName}Request) => {
    try {
      setLoading(true);
      const result = await ${camelName}MockService.update(data);
      setError(null);
      return result;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update');
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const remove = useCallback(async (id: string) => {
    try {
      setLoading(true);
      await ${camelName}MockService.delete(id);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete');
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  return { create, update, remove, loading, error };
};
`;
};

export const generateComponent = (config: ModuleConfig): string => {
  const { moduleName, fields, moduleLabel } = config;
  const pascalName = toPascalCase(moduleName);
  const camelName = toCamelCase(moduleName);

  const formFields = fields.map(field => {
    const requiredAttr = field.required ? ' required' : '';
    return `        <div className="form-group">
          <label htmlFor="${field.name}"${requiredAttr}>${field.label}${field.required ? ' *' : ''}</label>
          <input
            id="${field.name}"
            name="${field.name}"
            type="${field.type === 'number' ? 'number' : field.type === 'date' ? 'date' : 'text'}"
            value={formData.${field.name} ?? ''}
            onChange={handleInputChange}
            placeholder="请输入${field.label}"
          />
        </div>`;
  }).join('\n');

  const tableHeaders = fields.map(field => `          <th>${field.label}</th>`).join('\n');

  const tableCells = fields.map(field => `            <td>{item.${field.name}?.toString() ?? '-'}</td>`).join('\n');

  return `import { useState } from 'react';
import type { ${pascalName}, Create${pascalName}Request } from '../types/${moduleName}';
import { use${pascalName}List, use${pascalName}Actions } from '../hooks/use${pascalName}';

interface ${pascalName}ListProps {
  onEdit?: (item: ${pascalName}) => void;
  onView?: (item: ${pascalName}) => void;
}

const ${pascalName}List = ({ onEdit, onView }: ${pascalName}ListProps) => {
  const { data, loading, total, refresh } = use${pascalName}List();
  const { remove } = use${pascalName}Actions();
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState<Create${pascalName}Request>({
${fields.map(f => `    ${f.name}: ${f.type === 'string' ? "''" : f.type === 'number' ? '0' : f.type === 'boolean' ? 'false' : f.type === 'date' ? "''" : f.type === 'array' ? '[]' : '{}'},`).join('\n')}
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : type === 'number' ? Number(value) : value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const { create } = use${pascalName}Actions();
      await create(formData);
      setShowModal(false);
      refresh();
      setFormData({
${fields.map(f => `        ${f.name}: ${f.type === 'string' ? "''" : f.type === 'number' ? '0' : f.type === 'boolean' ? 'false' : f.type === 'date' ? "''" : f.type === 'array' ? '[]' : '{}'},`).join('\n')}
      });
    } catch (err) {
      console.error('Create failed:', err);
    }
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('确定要删除吗？')) {
      try {
        await remove(id);
        refresh();
      } catch (err) {
        console.error('Delete failed:', err);
      }
    }
  };

  if (loading) return <div className="loading">加载中...</div>;

  return (
    <div className="${camelName}-list">
      <div className="page-header">
        <h2>${moduleLabel}管理</h2>
        <button className="btn btn-primary" onClick={() => setShowModal(true)}>
          新增${moduleLabel}
        </button>
      </div>

      <div className="table-container">
        <table className="data-table">
          <thead>
            <tr>
${tableHeaders}
              <th>操作</th>
            </tr>
          </thead>
          <tbody>
            {data.map(item => (
              <tr key={item.id}>
${tableCells}
                <td>
                  <button className="btn btn-link" onClick={() => onView?.(item)}>查看</button>
                  <button className="btn btn-link" onClick={() => onEdit?.(item)}>编辑</button>
                  <button className="btn btn-link btn-danger" onClick={() => handleDelete(item.id)}>删除</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="table-footer">共 {total} 条数据</div>
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>新增${moduleLabel}</h3>
              <button className="btn-close" onClick={() => setShowModal(false)}>×</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
${formFields}
              </div>
              <div className="modal-footer">
                <button type="button" className="btn" onClick={() => setShowModal(false)}>取消</button>
                <button type="submit" className="btn btn-primary">确认</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ${pascalName}List;
`;
};

export const generatePage = (config: ModuleConfig): string => {
  const { moduleName, moduleLabel } = config;
  const pascalName = toPascalCase(moduleName);
  const camelName = toCamelCase(moduleName);

  return `import ${pascalName}List from '../components/${pascalName}List';
import './${moduleName}.css';

const ${pascalName}Page = () => {
  return (
    <div className="${camelName}-page">
      <div className="page-title">${moduleLabel}管理</div>
      <${pascalName}List />
    </div>
  );
};

export default ${pascalName}Page;
`;
};

export const generatePageCss = (config: ModuleConfig): string => {
  const { moduleName } = config;
  const camelName = toCamelCase(moduleName);

  return `.${camelName}-page {
  padding: 20px;
  min-height: 100vh;
  background: var(--bg-color);
}

.page-title {
  font-size: 28px;
  font-weight: 700;
  color: var(--text-primary);
  margin: 0 0 24px 0;
}

.${camelName}-list .page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.${camelName}-list .page-header h2 {
  color: var(--text-primary);
  margin: 0;
}

.btn {
  padding: 8px 16px;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  font-size: 14px;
  transition: all 0.2s ease;
}

.btn-primary {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
}

.btn-primary:hover {
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
}

.btn-link {
  background: none;
  color: #667eea;
  padding: 4px 8px;
}

.btn-link:hover {
  text-decoration: underline;
}

.btn-danger {
  color: #ef4444;
}

.table-container {
  background: var(--card-bg);
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.data-table {
  width: 100%;
  border-collapse: collapse;
}

.data-table th {
  background: rgba(102, 126, 234, 0.1);
  padding: 12px 16px;
  text-align: left;
  color: var(--text-primary);
  font-weight: 600;
  border-bottom: 2px solid rgba(102, 126, 234, 0.2);
}

.data-table td {
  padding: 12px 16px;
  border-bottom: 1px solid rgba(0, 0, 0, 0.05);
  color: var(--text-secondary);
}

.data-table tbody tr:hover {
  background: rgba(102, 126, 234, 0.05);
}

.table-footer {
  padding: 12px 16px;
  text-align: right;
  color: var(--text-secondary);
  font-size: 14px;
}

.loading {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 200px;
  color: var(--text-secondary);
}

.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 1000;
  backdrop-filter: blur(4px);
}

.modal-content {
  background: var(--card-bg);
  border-radius: 12px;
  width: 90%;
  max-width: 500px;
  max-height: 80vh;
  overflow-y: auto;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px 24px;
  border-bottom: 1px solid rgba(0, 0, 0, 0.1);
}

.modal-header h3 {
  margin: 0;
  color: var(--text-primary);
}

.btn-close {
  background: none;
  border: none;
  font-size: 24px;
  cursor: pointer;
  color: var(--text-secondary);
}

.modal-body {
  padding: 24px;
}

.modal-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  padding: 16px 24px;
  border-top: 1px solid rgba(0, 0, 0, 0.1);
}

.form-group {
  margin-bottom: 16px;
}

.form-group label {
  display: block;
  margin-bottom: 8px;
  color: var(--text-primary);
  font-weight: 500;
}

.form-group label[required]::after {
  content: ' *';
  color: #ef4444;
}

.form-group input {
  width: 100%;
  padding: 10px 12px;
  border: 1px solid rgba(0, 0, 0, 0.1);
  border-radius: 6px;
  font-size: 14px;
  background: var(--input-bg);
  color: var(--text-primary);
  transition: border-color 0.2s ease;
}

.form-group input:focus {
  outline: none;
  border-color: #667eea;
}
`;
};
