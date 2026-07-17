export function PageStub({ title, note }: { title: string; note: string }) {
  return (
    <div className="space-y-3">
      <h1 className="text-xl font-bold tracking-tight text-fg">{title}</h1>
      <div className="panel p-8 text-sm text-muted">{note}</div>
    </div>
  );
}
