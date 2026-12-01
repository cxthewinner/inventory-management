import { useEffect, useState } from "react";
import { getCurrentUser, type UserResponse } from "../api/auth";

export default function DashboardPage() {
  const [user, setUser] = useState<UserResponse | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    getCurrentUser()
      .then(setUser)
      .catch((err) => {
        setError(
          err instanceof Error ? err.message : "Request failed"
        );
      });
  }, []);

  return (
    <section className="dashboard">
      <h1>Dashboard</h1>
      <p>Welcome to Inventory Management System.</p>

      {error && <p className="error">{error}</p>}

      {!user && !error && <p>Loading user information...</p>}

      {user && (
        <div className="user-card">
          <h2>Account Information</h2>
          <p>Username: {user.username}</p>
          <p>Email: {user.email}</p>
          <p>Role: {user.role}</p>
          <p>Status: {user.enabled ? "Active" : "Disabled"}</p>
        </div>
      )}
    </section>
  );
}
