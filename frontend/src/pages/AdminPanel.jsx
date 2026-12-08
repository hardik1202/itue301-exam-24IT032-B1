export default function AdminPanel() {
  return (
    <main className="page-shell">
      <div className="page-intro">
        <span className="eyebrow">ADMINISTRATION</span>
        <h1>Admin panel</h1>
        <p>Welcome to the SwiftParcel administration demo.</p>
      </div>
      <section className="surface-card agent-placeholder">
        <span className="agent-icon">A</span>
        <div>
          <h2>Admin workspace</h2>
          <p>Administrative tools can be added here. This demo account has the admin role.</p>
        </div>
      </section>
    </main>
  );
}
