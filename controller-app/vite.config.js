import { defineConfig } from 'vite'
import fs from 'fs';

export default defineConfig({
  server: {
    https: {
      key: fs.readFileSync('YOUR_KEY.pem'),
      cert: fs.readFileSync('YOUR_CERT.pem')
    },
    host: true,
    port: 5173
  },
})
