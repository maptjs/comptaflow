import Sidebar from "./Sidebar";
import TopBar from "./TopBar";

export default function Shell({ children, eyebrow, title }) {
  return (
    <div className="grid grid-cols-[240px_1fr] min-h-screen">
      <Sidebar />
      <main className="px-9 pt-7 pb-12 max-w-[1320px] w-full">
        <TopBar />
        {(eyebrow || title) && (
          <div className="mb-6">
            {eyebrow && (
              <div className="text-[11px] uppercase tracking-wider text-inkfaint mb-1.5">{eyebrow}</div>
            )}
            {title && <div className="font-display font-bold text-[23px] -tracking-tight">{title}</div>}
          </div>
        )}
        {children}
      </main>
    </div>
  );
}
