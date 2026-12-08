import {defineConfig} from 'vite';
import {audiobookPlugin} from './server/audiobook.js';
import {exportPlugin} from './server/export.js';
export default defineConfig({plugins:[audiobookPlugin(),exportPlugin()],server:{host:'127.0.0.1'}});
