import React from "react";
import { Navigate } from "react-router-dom";
import { getUser, getToken } from "../utils/auth";

export default function RoleRedirect() {
  const token = getToken();
  const user = getUser();

  
  if (!token || !user) return <Navigate to="/login" replace />;


  switch (user.role) {
    case "SYSTEM_ADMIN":
      return <Navigate to="/admin" replace />;

    case "STORE_OWNER":
      return <Navigate to="/owner" replace />;

    case "NORMAL_USER":
    default:
      return <Navigate to="/profile" replace />;
  }
}
