export type FieldType = 'string' | 'number' | 'boolean' | 'date' | 'enum'

export interface FieldDef {
  name: string
  label: string
  type: FieldType
  required?: boolean
  enumValues?: string[]
  description?: string
}

export interface ModuleDef {
  name: string
  fields: FieldDef[]
}

export interface GeneratedFile {
  path: string
  content: string
}

export interface GeneratedModule {
  files: GeneratedFile[]
}
