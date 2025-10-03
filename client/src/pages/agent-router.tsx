import { Routes, Route, Navigate } from "react-router-dom";
import AgentOverview from "./agent-overview";
import { AgentProperties } from "./agent-properties";
import { AgentAppointments } from "./agent-appointments";
import { AgentLicense } from "./agent-license";
import { AgentShowingRequests } from "./agent-showing-requests";

export function AgentRouter() {
  return (
    <Routes>
      <Route path="" element={<AgentOverview />} />
      <Route path="properties" element={<AgentProperties />} />
      <Route path="requests" element={<AgentShowingRequests />} />
      <Route path="appointments" element={<AgentAppointments />} />
      <Route path="license" element={<AgentLicense />} />
    </Routes>
  );
}