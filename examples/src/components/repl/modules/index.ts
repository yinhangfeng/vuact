import vue from 'vue?url';
import vuact from 'vuact?url';
import vuactJsxRuntime from 'vuact/jsx-runtime?url';
import vuactDom from 'vuact-dom?url';
import vuactDomClient from 'vuact-dom/client?url';

const base = import.meta.env.BASE_URL;

export const builtinModules = __DEV__
  ? {
      vue,
      react: vuact,
      'react-dom': vuactDom,
      vuact: vuact,
      'vuact/jsx-runtime': vuactJsxRuntime,
      'vuact-dom': vuactDom,
      'vuact-dom/client': vuactDomClient,
    }
  : {
      vue: `${base}vue.js`,
      react: `${base}vuact.js`,
      'react/jsx-runtime': `${base}vuact/jsx-runtime.js`,
      'react-dom': `${base}vuact-dom.js`,
      'react-dom/client': `${base}vuact-dom/client.js`,
      vuact: `${base}vuact.js`,
      'vuact/jsx-runtime': `${base}vuact/jsx-runtime.js`,
      'vuact-dom': `${base}vuact-dom.js`,
      'vuact-dom/client': `${base}vuact-dom/client.js`,
    };
