import { useEffect, useRef } from "react";
import { useNavigate, useRouterState } from "@tanstack/react-router";
import { useAuth } from "@/features/auth/hooks/useAuth";

// Route guards (`beforeLoad`) only run on navigation/reload. When a signed-in
// user signs out in place on an auth-required route, that route would stay
// mounted with a null user and keep rendering loaders/errors. Send them to the
// public home page as soon as the session drops.
export const useAuthSessionRedirect = (): void => {
  const { user, isUserLoading } = useAuth();
  const navigate = useNavigate();
  const isAuthRequiredRoute = useRouterState({
    select: (state) =>
      state.matches.some((match) => match.staticData.requiresAuth === true),
  });
  const hadSessionRef = useRef(Boolean(user));

  useEffect(() => {
    const isAuthenticated = Boolean(user);

    if (
      hadSessionRef.current &&
      !isAuthenticated &&
      !isUserLoading &&
      isAuthRequiredRoute
    ) {
      void navigate({ to: "/", replace: true });
    }

    hadSessionRef.current = isAuthenticated;
  }, [isAuthRequiredRoute, isUserLoading, navigate, user]);
};
