import { BrowserRouter, Routes, Route } from "react-router-dom";
import ProtectedRoute from "./routes/ProtectedRoute";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

import Login from "./pages/Login";
import Register from "./pages/Register";
import TwitterHome from "./pages/TwitterHome";

export default function App() {
  return (
    <BrowserRouter>
      <ToastContainer
        position="top-right"
        autoClose={3000}
        pauseOnFocusLoss={false} // tab değiştirince süre durmasın
        closeOnClick={false} // yanlışlıkla tıklayıp kapanmasın
      />
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        {/* Korumalı */}
        <Route element={<ProtectedRoute />}>
          <Route path="/" element={<TwitterHome />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
