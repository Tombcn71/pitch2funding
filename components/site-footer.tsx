export function SiteFooter() {
  return (
    <footer className="border-t border-line print:hidden">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 py-6 text-sm text-muted sm:flex-row sm:px-6">
        <p>Beta — example startups are marked as demo data.</p>
        <p>
          <a href="/agenda" className="mr-4 hover:text-fg">
            Agenda
          </a>
          <a href="/coaching" className="mr-4 hover:text-fg">
            Coaching
          </a>
          <a href="/contact" className="mr-4 hover:text-fg">
            Contact
          </a>
          Built by{" "}
          <a href="https://mooiwebdesign.com" target="_blank" rel="noopener noreferrer" className="text-fg hover:underline">
            mooiwebdesign.com
          </a>
        </p>
      </div>
    </footer>
  )
}
