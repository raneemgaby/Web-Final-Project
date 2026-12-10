import { defineConfig } from "vite"; 
import react from "@vitejs/plugin-react";    //enables React integration
import tailwindcss from "@tailwindcss/vite"

export default defineConfig({               //defines the Vite configuration
    plugins: [react(), tailwindcss()],                    //enables React and tailwind in vite
    server: {port: 5173,strictPort: true} //prevents Vite from switching to another port automatically
});