export type FieldType = 'string' | 'number' | 'boolean' | 'date' | 'array' | 'object';

export interface FieldDefinition {
  name: string;
  type: FieldType;
  label: string;
  required?: boolean;
  description?: string;
}

export interface ModuleConfig {
  moduleName: string;
  moduleLabel: string;
  fields: FieldDefinition[];
}

export interface GeneratedFile {
  path: string;
  content: string;
  type: 'page' | 'component' | 'types' | 'hooks' | 'mock' | 'service';
}

export interface GenerationResult {
  success: boolean;
  files: GeneratedFile[];
  error?: string;
}
