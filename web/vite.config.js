import {defineConfig} from 'vite'
export default defineConfig({resolve:{extensions:['.web.jsx','.jsx','.js','.json'],dedupe:['react','react-dom']},server:{fs:{allow:['..']}}})
