import { Routes, Route, Link } from "react-router-dom";
import PatientListPage from "./pages/PatientListPage";
import PatientDetailPage from "./pages/PatientDetailPage";
import "./App.css";

export default function App() {
  return (
    <div className="app">
      <header className="header">
        <Link to="/">
          <h1>FHIR Patients</h1>
        </Link>
      </header>

      <Routes>
        <Route path="/" element={<PatientListPage />} />
        <Route path="/patients/:id" element={<PatientDetailPage />} />
      </Routes>
    </div>
  );
}
