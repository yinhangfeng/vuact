import { domComponentsRegistry, documentSingletonComponents } from 'vuact';
import { form } from './components/form';
import {
  hoistableLink,
  hoistableMeta,
  hoistableScript,
  hoistableStyle,
  hoistableTitle,
} from './components/document-metadata';
import {
  documentSingletonHtml,
  documentSingletonHead,
  documentSingletonBody,
} from './components/document-singletons';

domComponentsRegistry['form'] = form;

domComponentsRegistry['title'] = hoistableTitle;
domComponentsRegistry['meta'] = hoistableMeta;
domComponentsRegistry['link'] = hoistableLink;
domComponentsRegistry['style'] = hoistableStyle;
domComponentsRegistry['script'] = hoistableScript;

documentSingletonComponents['html'] = documentSingletonHtml;
documentSingletonComponents['head'] = documentSingletonHead;
documentSingletonComponents['body'] = documentSingletonBody;
