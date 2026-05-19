import { useState, useCallback } from 'react';
import type { FieldDefinition, FieldType, GeneratedFile } from './types';
import { generateModule, downloadFile, copyToClipboard } from './generator';
import './Generator.css';

const fieldTypes: FieldType[] = ['string', 'number', 'boolean', 'date', 'array', 'object'];

const defaultField: FieldDefinition = {
  name: '',
  type: 'string',
  label: '',
  required: false,
};

const ModuleGenerator = () => {
  const [moduleName, setModuleName] = useState('');
  const [moduleLabel, setModuleLabel] = useState('');
  const [fields, setFields] = useState<FieldDefinition[]>([
    { ...defaultField, name: 'title', label: '标题', required: true },
  ]);
  const [generatedFiles, setGeneratedFiles] = useState<GeneratedFile[]>([]);
  const [activeTab, setActiveTab] = useState(0);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const addField = () => {
    setFields([...fields, { ...defaultField }]);
  };

  const removeField = (index: number) => {
    if (fields.length <= 1) return;
    setFields(fields.filter((_, i) => i !== index));
  };

  const updateField = (index: number, key: keyof FieldDefinition, value: string | boolean) => {
    const newFields = [...fields];
    newFields[index] = { ...newFields[index], [key]: value };
    setFields(newFields);
  };

  const handleGenerate = useCallback(() => {
    setError('');
    setSuccess('');

    const config = {
      moduleName: moduleName.trim(),
      moduleLabel: moduleLabel.trim() || moduleName.trim(),
      fields: fields.filter(f => f.name.trim()),
    };

    if (!config.moduleName) {
      setError('请输入模块名');
      return;
    }

    if (config.fields.length === 0) {
      setError('至少需要一个字段');
      return;
    }

    const result = generateModule(config);

    if (!result.success) {
      setError(result.error || '生成失败');
      return;
    }

    setGeneratedFiles(result.files);
    setActiveTab(0);
    setSuccess('代码生成成功！');
  }, [moduleName, moduleLabel, fields]);

  const handleCopyAll = async () => {
    const allContent = generatedFiles
      .map(f => `// ${f.path}\n\n${f.content}`)
      .join('\n\n' + '='.repeat(80) + '\n\n');
    const success = await copyToClipboard(allContent);
    if (success) {
      setSuccess('已复制所有代码到剪贴板');
    }
  };

  const handleDownloadAll = () => {
    generatedFiles.forEach(file => {
      const filename = file.path.split('/').pop() || 'file.ts';
      downloadFile(file.content, filename);
    });
    setSuccess('已下载所有文件');
  };

  const handleCopySingle = async (content: string) => {
    const success = await copyToClipboard(content);
    if (success) {
      setSuccess('已复制代码到剪贴板');
    }
  };

  const handleDownloadSingle = (content: string, path: string) => {
    const filename = path.split('/').pop() || 'file.ts';
    downloadFile(content, filename);
  };

  const typeLabels: Record<FieldType, string> = {
    string: '字符串',
    number: '数字',
    boolean: '布尔',
    date: '日期',
    array: '数组',
    object: '对象',
  };

  return (
    <div className="generator-container">
      <div className="generator-header">
        <h1 className="generator-title">业务模块生成器</h1>
        <p className="generator-subtitle">输入模块名和字段定义，一键生成完整业务代码</p>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      <div className="generator-content">
        <div className="config-panel">
          <div className="form-section">
            <h3 className="section-title">基本信息</h3>
            <div className="form-row">
              <div className="form-group">
                <label>模块名 *</label>
                <input
                  type="text"
                  value={moduleName}
                  onChange={e => setModuleName(e.target.value)}
                  placeholder="如: user, product, order"
                />
                <small>驼峰命名，如 userOrder</small>
              </div>
              <div className="form-group">
                <label>模块显示名</label>
                <input
                  type="text"
                  value={moduleLabel}
                  onChange={e => setModuleLabel(e.target.value)}
                  placeholder="如: 用户, 产品, 订单"
                />
              </div>
            </div>
          </div>

          <div className="form-section">
            <div className="section-header">
              <h3 className="section-title">字段定义</h3>
              <button className="btn btn-secondary" onClick={addField}>
                + 添加字段
              </button>
            </div>
            <div className="fields-list">
              {fields.map((field, index) => (
                <div key={index} className="field-row">
                  <div className="field-name">
                    <label>字段名</label>
                    <input
                      type="text"
                      value={field.name}
                      onChange={e => updateField(index, 'name', e.target.value)}
                      placeholder="字段名"
                    />
                  </div>
                  <div className="field-label">
                    <label>显示名</label>
                    <input
                      type="text"
                      value={field.label}
                      onChange={e => updateField(index, 'label', e.target.value)}
                      placeholder="显示名"
                    />
                  </div>
                  <div className="field-type">
                    <label>类型</label>
                    <select
                      value={field.type}
                      onChange={e => updateField(index, 'type', e.target.value as FieldType)}
                    >
                      {fieldTypes.map(type => (
                        <option key={type} value={type}>
                          {typeLabels[type]}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="field-required">
                    <label>必填</label>
                    <input
                      type="checkbox"
                      checked={field.required}
                      onChange={e => updateField(index, 'required', e.target.checked)}
                    />
                  </div>
                  <div className="field-actions">
                    <button
                      className="btn btn-icon"
                      onClick={() => removeField(index)}
                      disabled={fields.length <= 1}
                    >
                      ×
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <button className="btn btn-primary btn-generate" onClick={handleGenerate}>
            生成代码
          </button>
        </div>

        {generatedFiles.length > 0 && (
          <div className="preview-panel">
            <div className="preview-header">
              <div className="tabs">
                {generatedFiles.map((file, index) => (
                  <button
                    key={index}
                    className={`tab ${activeTab === index ? 'active' : ''}`}
                    onClick={() => setActiveTab(index)}
                  >
                    {file.type}
                  </button>
                ))}
              </div>
              <div className="preview-actions">
                <button className="btn btn-secondary" onClick={handleCopyAll}>
                  复制全部
                </button>
                <button className="btn btn-secondary" onClick={handleDownloadAll}>
                  下载全部
                </button>
              </div>
            </div>
            <div className="file-info">
              <span className="file-path">{generatedFiles[activeTab].path}</span>
              <div className="file-actions">
                <button
                  className="btn btn-link"
                  onClick={() => handleCopySingle(generatedFiles[activeTab].content)}
                >
                  复制
                </button>
                <button
                  className="btn btn-link"
                  onClick={() =>
                    handleDownloadSingle(
                      generatedFiles[activeTab].content,
                      generatedFiles[activeTab].path
                    )
                  }
                >
                  下载
                </button>
              </div>
            </div>
            <pre className="code-preview">
              <code>{generatedFiles[activeTab].content}</code>
            </pre>
          </div>
        )}
      </div>
    </div>
  );
};

export default ModuleGenerator;
