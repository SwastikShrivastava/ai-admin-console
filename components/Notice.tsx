export function Notice({
  children,
  tone = "ok",
}: {
  children: React.ReactNode;
  tone?: "ok" | "bad";
}) {
  const toneClass =
    tone === "ok" ? "bg-accent-soft text-accent" : "bg-danger-soft text-danger";
  return (
    <p className={`mb-4 rounded-md px-3 py-2 text-sm ${toneClass}`}>{children}</p>
  );
}
