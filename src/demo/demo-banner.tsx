import { useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { IS_DEMO } from "./config";

export function DemoBanner() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  if (!IS_DEMO) return null;

  const restart = async () => {
    const { resetDemo } = await import("./client");
    resetDemo();
    queryClient.clear();
    navigate({ to: "/auth", search: { mode: "login" } });
  };

  return (
    <div className="flex flex-wrap items-center justify-center gap-x-3 bg-foreground px-4 py-1 text-center text-sm text-background">
      <span>Versi demo. Semua data fiktif dan hanya tersimpan di tab ini.</span>
      <button
        type="button"
        onClick={restart}
        className="min-h-8 font-semibold underline underline-offset-4"
      >
        Ulang dari awal
      </button>
    </div>
  );
}
