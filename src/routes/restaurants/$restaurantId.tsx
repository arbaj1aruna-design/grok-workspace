import { createFileRoute, Navigate } from "@tanstack/react-router";

export const Route = createFileRoute("/restaurants/$restaurantId")({
  component: function Gone() {
    return <Navigate to="/" />;
  },
});
