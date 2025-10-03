import { Routes, Route, Navigate } from "react-router-dom";
import ClientOverview from "./client-overview";
import { ClientProperties } from "./client-properties";
import { ClientAppointments } from "./client-appointments";
import { ClientProfile } from "./client-profile";
import ClientFavorites from "./client-favorites";

export function ClientRouter() {
  return (
    <Routes>
      <Route path="" element={<ClientOverview />} />
      <Route path="properties" element={<ClientProperties />} />
      <Route path="appointments" element={<ClientAppointments />} />
      <Route path="favorites" element={<ClientFavorites />} />
      <Route path="profile" element={<ClientProfile />} />
    </Routes>
  );
}