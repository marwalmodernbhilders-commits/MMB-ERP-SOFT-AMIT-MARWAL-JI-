export default function HomePage() {
  return (
    <main className="workspace-page">
      <header className="workspace-toolbar">
        <div className="toolbar-user">
          <span className="brand-mark" aria-hidden="true">MMB</span>
          <div className="toolbar-identity">
            <strong>Marwal Modern Builders</strong>
            <span>Public ERP workspace</span>
          </div>
        </div>
      </header>
      <section className="workspace-frame" aria-label="ERP workspace">
        <iframe src="/index.html" title="MMB project operations workspace" />
      </section>
    </main>
  )
}
