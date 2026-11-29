import React from 'react';

export interface ButtonProps {
  value?: string;
  onChange?: (value: string) => void;
  suffixIcon?: React.ReactNode;
}

export function Button(props: ButtonProps) {
  return (
    <button onClick={() => props.onChange?.('next')}>
      {props.value}
      {props.suffixIcon}
    </button>
  );
}

Button.Group = function ButtonGroup(props: { children?: React.ReactNode }) {
  return <div>{props.children}</div>;
};

export function useTheme() {
  return 'light';
}

export function message(content: string) {
  return `message:${content}`;
}

export interface UploadProps {
  fileList?: string[];
  onChange?: (info: { file: string; fileList: string[] }, event: Event) => void;
}

export function Upload(props: UploadProps) {
  return (
    <button
      onClick={(event) =>
        props.onChange?.(
          { file: 'fixture.txt', fileList: props.fileList ?? [] },
          event.nativeEvent
        )
      }
    >
      Upload
    </button>
  );
}

export const version = '0.0.0';

export default Button;
