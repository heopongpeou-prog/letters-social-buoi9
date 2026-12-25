import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)

if (new URLSearchParams(location.search).has("guide")) {
  import("./guide.js").then(({ toggleAnnotations }) => {
    window.addEventListener("keydown", (e) => {
      if (e.key === "F2") toggleAnnotations();
    });
  });
}
