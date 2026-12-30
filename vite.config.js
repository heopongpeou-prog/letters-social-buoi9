import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// Tự động nhận diện tên Repository khi build trên GitHub Actions (GitHub Pages),
// mặc định là /letters-social-buoi9/ khi chạy trên máy tính.
const repoName = process.env.GITHUB_REPOSITORY?.split('/')[1]

export default defineConfig({
  base: repoName ? `/${repoName}/` : '/letters-social-buoi9/',
  plugins: [react()],
})
