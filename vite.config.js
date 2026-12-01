import {defineConfig} from 'vite';
import tailwindcss from '@tailwindcss/vite';
export default defineConfig({base:'./',build:{assetsInlineLimit:0},plugins:[tailwindcss()],test:{environment:'jsdom',pool:'threads',maxWorkers:1,minWorkers:1}});
