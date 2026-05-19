import type { ModuleConfig, GeneratedFile, GenerationResult } from './types';
import {
  generateTypes,
  generateService,
  generateMock,
  generateHooks,
  generateComponent,
  generatePage,
  generatePageCss,
} from './templates';

const toPascalCase = (str: string): string => {
  return str.charAt(0).toUpperCase() + str.slice(1);
};

export const generateModule = (config: ModuleConfig): GenerationResult => {
  try {
    const { moduleName } = config;
    const pascalName = toPascalCase(moduleName);

    if (!moduleName || !/^[a-zA-Z][a-zA-Z0-9]*$/.test(moduleName)) {
      return {
        success: false,
        files: [],
        error: '模块名必须是有效的标识符（字母开头，字母数字组合）',
      };
    }

    if (config.fields.length === 0) {
      return {
        success: false,
        files: [],
        error: '至少需要定义一个字段',
      };
    }

    const invalidFields = config.fields.filter(
      f => !f.name || !/^[a-zA-Z][a-zA-Z0-9]*$/.test(f.name)
    );
    if (invalidFields.length > 0) {
      return {
        success: false,
        files: [],
        error: `字段名无效: ${invalidFields.map(f => f.name || '(空)').join(', ')}`,
      };
    }

    const files: GeneratedFile[] = [
      {
        path: `src/types/${moduleName}.ts`,
        content: generateTypes(config),
        type: 'types',
      },
      {
        path: `src/services/${moduleName}.ts`,
        content: generateService(config),
        type: 'service',
      },
      {
        path: `src/mock/${moduleName}.ts`,
        content: generateMock(config),
        type: 'mock',
      },
      {
        path: `src/hooks/use${pascalName}.ts`,
        content: generateHooks(config),
        type: 'hooks',
      },
      {
        path: `src/components/${pascalName}List.tsx`,
        content: generateComponent(config),
        type: 'component',
      },
      {
        path: `src/pages/${pascalName}Page.tsx`,
        content: generatePage(config),
        type: 'page',
      },
      {
        path: `src/pages/${moduleName}.css`,
        content: generatePageCss(config),
        type: 'page',
      },
    ];

    return {
      success: true,
      files,
    };
  } catch (error) {
    return {
      success: false,
      files: [],
      error: error instanceof Error ? error.message : '生成失败',
    };
  }
};

export const downloadFile = (content: string, filename: string) => {
  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

export const copyToClipboard = async (text: string): Promise<boolean> => {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    document.body.appendChild(textarea);
    textarea.select();
    const success = document.execCommand('copy');
    document.body.removeChild(textarea);
    return success;
  }
};
