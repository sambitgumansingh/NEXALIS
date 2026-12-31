export default function Template({ children }: { children: React.ReactNode }) {
  return (
    <>
      <div aria-hidden className="page-sweep" />
      <div className="page-fade">{children}</div>
    </>
  );
}
