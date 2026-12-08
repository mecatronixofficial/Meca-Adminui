/* eslint-disable react-refresh/only-export-components */
import { lazy, Suspense, type ReactNode } from "react";
import { createBrowserRouter, Navigate, useLocation, useParams, type RouteObject } from "react-router-dom";
import ErrorPage from "../components/feedback/ErrorPage";
import { RequirePage } from "../components/layout/RequirePage";
import type { AdminPage } from "../lib/types";
import { Spinner } from "../components/ui/ui";

const AdminShell = lazy(() => import("../components/layout/AdminShell"));
const Auth = lazy(() => import("../components/auth/Auth"));
const ForgotPassword = lazy(() => import("../components/auth/ForgotPassword"));
const ResetPassword = lazy(() => import("../components/auth/ResetPassword"));
const Dash = lazy(() => import("../pages/dash/Dash"));
const Enquiries = lazy(() => import("../pages/enquiries/Enquiries"));
const Reviews = lazy(() => import("../pages/reviews/Reviews"));
const Banners = lazy(() => import("../pages/banners/Banners"));
const Careers = lazy(() => import("../pages/careers/Careers"));
const Blogs = lazy(() => import("../pages/blogs/Blogs"));
const OurWorks = lazy(() => import("../pages/works/OurWorks"));
const WorkEditor = lazy(() => import("../pages/works/WorkEditor"));
const TechStack = lazy(() => import("../pages/tech/TechStack"));
const ContactSettings = lazy(() => import("../pages/contact/ContactSettings"));
const Account = lazy(() => import("../pages/account/Account"));

/** A page that needs page access (see src/lib/pages.ts). */
const only = (page: AdminPage, element: ReactNode) => <RequirePage page={page}>{element}</RequirePage>;

const RouteLoader = () => <Spinner className="min-h-dvh bg-paper" />;

/** Full-page routes (sign-in flow and the shell itself) wait with a full-page loader. */
const deferred = (element: ReactNode) => <Suspense fallback={<RouteLoader />}>{element}</Suspense>;

/** Pages that became a tab of another page; old links (and ?open=) keep working. */
function TabRedirect({ to, tab }: { to: string; tab?: string }) {
  const { search } = useLocation();
  const { id } = useParams();
  const params = new URLSearchParams(search);
  if (tab) params.set("tab", tab);
  // Old enquiry detail URLs (/enquiries/:id) open the enquiry in the list's viewer.
  if (id) params.set("open", id);
  return <Navigate to={`/mec-admin/${to}?${params}`} replace />;
}

/** Pages rendered in the admin shell's <Outlet /> (AdminShell wraps them in its own Suspense). */
const adminPages: RouteObject[] = [
  { index: true, element: <Dash /> },
  { path: "enquiries", element: <RequirePage page="enquiries" also={["previews"]}><Enquiries /></RequirePage> },
  { path: "enquiries/:id", element: <TabRedirect to="enquiries" /> },
  { path: "previews", element: <TabRedirect to="enquiries" tab="previews" /> },
  { path: "reviews", element: <RequirePage page="reviews" also={["subscribers"]}><Reviews /></RequirePage> },
  { path: "subscribers", element: <TabRedirect to="reviews" tab="subscribers" /> },
  { path: "banners", element: only("banners", <Banners />) },
  { path: "team", element: <TabRedirect to="contact" tab="team" /> },
  { path: "careers", element: <RequirePage page="careers" also={["applications"]}><Careers /></RequirePage> },
  { path: "applications", element: <TabRedirect to="careers" tab="applications" /> },
  { path: "blogs", element: only("blogs", <Blogs />) },
  { path: "works", element: <RequirePage page="projects" also={["clients"]}><OurWorks /></RequirePage> },
  { path: "works/:id", element: only("projects", <WorkEditor />) },
  // Works, Projects and "Work details & media" are now one page. ?slug= opens that work.
  { path: "work", element: <TabRedirect to="works" /> },
  { path: "project", element: <TabRedirect to="works" /> },
  { path: "project-media", element: <TabRedirect to="works" /> },
  { path: "meca-board", element: <TabRedirect to="tech" tab="meca-board" /> },
  { path: "tech", element: <RequirePage page="tech" also={["meca-board"]}><TechStack /></RequirePage> },
  { path: "clients", element: <TabRedirect to="works" tab="clients" /> },
  { path: "contact", element: <RequirePage page="contact" also={["team"]}><ContactSettings /></RequirePage> },
  // Admins are managed under My account → My team.
  { path: "admin", element: <Navigate to="/mec-admin/account#team" replace /> },
  { path: "account", element: <Account /> },
  // Unknown admin URLs keep the sidebar so the admin can navigate away.
  { path: "*", element: <ErrorPage statusCode={404} inline /> },
];

const router = createBrowserRouter([
  { path: "/", element: deferred(<Auth />), errorElement: <ErrorPage /> },
  // Server emails link to `${ADMIN_URL}/login`; keep one canonical sign-in URL.
  { path: "/login", element: <Navigate to="/" replace /> },
  { path: "/forgot-password", element: deferred(<ForgotPassword />), errorElement: <ErrorPage /> },
  { path: "/reset-password/:token", element: deferred(<ResetPassword />), errorElement: <ErrorPage /> },
  {
    path: "/mec-admin",
    // AdminShell checks the session and renders pages (lazy, inside its own Suspense) in <Outlet />.
    // Its own errorElement covers failures of the shell itself, such as a stale chunk after a deploy.
    element: deferred(<AdminShell />),
    errorElement: <ErrorPage />,
    children: [
      {
        // Errors thrown by a page render inside the shell, so the sidebar stays usable.
        errorElement: <ErrorPage inline />,
        children: adminPages,
      },
    ],
  },
  { path: "*", element: <ErrorPage statusCode={404} /> },
]);

export default router;
