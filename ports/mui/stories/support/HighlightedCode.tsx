import { defineComponent } from 'vue';

export const HighlightedCode = defineComponent({
  name: 'HighlightedCode',
  props: {
    code: { type: String, default: '' },
    language: { type: String, default: 'jsx' },
  },
  setup(props) {
    return () => (
      <pre class="mui-docs-highlighted-code" data-language={props.language}>
        <code>{props.code}</code>
      </pre>
    );
  },
});
