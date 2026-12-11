import { Navigate, Route, Routes } from "react-router-dom";
import Layout from "./components/Layout";
import ProtectedRoute from "./components/ProtectedRoute";
import Auth from "./pages/Auth";
import Dashboard from "./pages/Dashboard";
import Browse from "./pages/Browse";
import Upload from "./pages/Upload";
import Profile from "./pages/Profile";
import Admin from "./pages/Admin";

function PrivatePage({ children, admin }) {
  return <ProtectedRoute admin={admin}><Layout>{children}</Layout></ProtectedRoute>;
}
export default function App() {
  return <Routes>
    <Route path="/login" element={<Auth mode="login"/>}/>
    <Route path="/register" element={<Auth mode="register"/>}/>
    <Route path="/dashboard" element={<PrivatePage><Dashboard/></PrivatePage>}/>
    <Route path="/browse" element={<PrivatePage><Browse/></PrivatePage>}/>
    <Route path="/upload" element={<PrivatePage><Upload/></PrivatePage>}/>
    <Route path="/my-uploads" element={<PrivatePage><Browse mine/></PrivatePage>}/>
    <Route path="/profile" element={<PrivatePage><Profile/></PrivatePage>}/>
    <Route path="/admin" element={<PrivatePage admin><Admin/></PrivatePage>}/>
    <Route path="*" element={<Navigate to="/dashboard" replace/>}/>
  </Routes>;
}
