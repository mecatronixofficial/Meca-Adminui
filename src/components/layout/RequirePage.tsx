import type { ReactNode } from "react";
import { canUse, pageInfo } from "../../lib/pages";
import type { AdminPage } from "../../lib/types";
import ErrorPage from "../feedback/ErrorPage";
import { useSession } from "./session";

/** Shows the page only to admins with access to it (or to any of `also`); the API enforces the same rule. */
export function RequirePage({ page, also = [], children }: { page: AdminPage; also?: AdminPage[]; children: ReactNode }) {
  const { user } = useSession();
  if ([page, ...also].some((key) => canUse(user, key))) return children;
  return (
    <ErrorPage
      statusCode={403}
      inline
      message={`You don't have access to ${pageInfo(page)?.label ?? "this page"}. Ask a superadmin to give you access from My account → My team.`}
    />
  );
}
