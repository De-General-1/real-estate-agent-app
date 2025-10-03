import { Routes, Route } from "react-router-dom";
import AdminOverview from "./admin-overview";
import { AdminUsers } from "./admin-users";
import { AdminLicenses } from "./admin-licenses";
import { AdminProperties } from "./admin-properties";
import { AdminAppointments } from "./admin-appointments";

export function AdminRouter() {
  return (
    <Routes>
      <Route path="" element={<AdminOverview />} />
      <Route path="users" element={<AdminUsers />} />
      <Route path="licenses" element={<AdminLicenses />} />
      <Route path="properties" element={<AdminProperties />} />
      <Route path="appointments" element={<AdminAppointments />} />
    </Routes>
  );
}