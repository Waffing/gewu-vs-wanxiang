import './ui/style.css';
import { App } from './ui/app.ts';
const app = new App();
void app.boot();
(window as unknown as { __app: App }).__app = app;
