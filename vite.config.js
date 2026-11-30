import {defineConfig} from 'vite';
import {audiobookPlugin} from './server/audiobook.js';
export default defineConfig({plugins:[audiobookPlugin()],server:{host:'127.0.0.1'}});
