import { Routes, Route } from "react-router-dom"
import CEditor from "./pages/CEditor"

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<CEditor />} />
    </Routes>
  )
}