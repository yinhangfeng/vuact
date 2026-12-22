import { domComponentsRegistry } from 'vuact';
import { form } from './components/form';
import {
  hoistableLink,
  hoistableMeta,
  hoistableStyle,
  hoistableTitle,
} from './components/document-metadata';

domComponentsRegistry['form'] = form;

domComponentsRegistry['title'] = hoistableTitle;
domComponentsRegistry['meta'] = hoistableMeta;
domComponentsRegistry['link'] = hoistableLink;
domComponentsRegistry['style'] = hoistableStyle;
