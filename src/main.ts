import './styles.css';
import { mount } from './ui/app';

const root = document.querySelector<HTMLDivElement>('#app');

if (root === null) {
  throw new Error('Missing #app mount point');
}

mount(root);
