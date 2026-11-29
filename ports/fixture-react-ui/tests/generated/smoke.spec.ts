import { describe, expect, it } from 'vitest';
import * as portExports from '../../src';

describe('@vuact/fixture-react-ui generated smoke', () => {
  it('Button 可以从 port 入口导入', () => {
    expect(portExports.Button).toBeDefined();
  });
  it('DefaultButton 可以从 port 入口导入', () => {
    expect(portExports.DefaultButton).toBeDefined();
  });
  it('Upload 可以从 port 入口导入', () => {
    expect(portExports.Upload).toBeDefined();
  });
});
