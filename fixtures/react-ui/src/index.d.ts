import type React from 'react';

export interface ButtonProps {
  value?: string;
  onChange?: (value: string) => void;
  suffixIcon?: React.ReactNode;
}

export declare function Button(props: ButtonProps): React.ReactElement;

export declare namespace Button {
  function Group(props: { children?: React.ReactNode }): React.ReactElement;
}

export declare function useTheme(): string;

export declare function message(content: string): string;

export interface UploadProps {
  fileList?: string[];
  onChange?: (info: { file: string; fileList: string[] }, event: Event) => void;
}

export declare function Upload(props: UploadProps): React.ReactElement;

export declare const version: string;

export default Button;
