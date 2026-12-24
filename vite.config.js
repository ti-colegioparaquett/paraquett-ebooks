import {defineConfig} from 'vite';
import {audiobookPlugin} from './server/audiobook.js';
import {exportPlugin} from './server/export.js';
// modo "nuvem": página estática com caminhos relativos, sem os serviços locais (scripts/build-nuvem.sh).
export default defineConfig(({mode})=>mode==='nuvem'
  ?{base:'./',build:{outDir:'dist-nuvem',copyPublicDir:false}}
  :{plugins:[audiobookPlugin(),exportPlugin()],server:{host:'127.0.0.1'}});
