import { Outlet, createFileRoute } from "@tanstack/react-router";

// Shared shell for the public legal pages under /legal/* (English documents,
// Turkish translations, KVKK notice and the legal index). The root layout
// already supplies navbar/footer.
export const Route = createFileRoute("/legal")({
  component: LegalLayoutRoute,
});

function LegalLayoutRoute() {
  return (
    <div className="min-h-[60vh]">
      <Outlet />
    </div>
  );
}
