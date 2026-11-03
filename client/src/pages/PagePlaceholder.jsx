// Lightweight fallback content for routes that are still being drafted.
function PagePlaceholder({ title }) {
  return (
    <main className="page-placeholder">
      <p className="eyebrow">Portfolio site</p>
      <h1>{title}</h1>
      <p>This page will be added in the next implementation stage.</p>
    </main>
  )
}

export default PagePlaceholder
