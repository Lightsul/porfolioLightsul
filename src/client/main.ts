import '../styles/site.css';
import { mountInk } from './ink';

document.querySelectorAll<HTMLElement>('[data-ink]').forEach(mountInk);
