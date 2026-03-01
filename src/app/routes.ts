import { createBrowserRouter } from "react-router";
import { JoinSession } from "./pages/JoinSession";
import { HostDashboard } from "./pages/HostDashboard";
import { ParticipantQuiz } from "./pages/ParticipantQuiz";

export const router = createBrowserRouter([
  {
    path: "/",
    Component: JoinSession,
  },
  {
    path: "/host/:sessionCode",
    Component: HostDashboard,
  },
  {
    path: "/participant/:sessionCode",
    Component: ParticipantQuiz,
  },
]);
