import type { ReactNode } from 'react'
import { NavLink } from 'react-router-dom'

interface LayoutProps {
  children: ReactNode
}

export default function Layout({ children }: LayoutProps) {
  return (
    <>
      <header>
        <h1>Campus Issue Reporting</h1>
        <nav>
          <NavLink to="/report" end>
            {({ isActive }) => (
              <button
                type="button"
                disabled={isActive}
                aria-disabled={isActive}
              >
                Report Issue
              </button>
            )}
          </NavLink>
          <NavLink to="/" end>
            {({ isActive }) => (
              <button
                type="button"
                disabled={isActive}
                aria-disabled={isActive}
              >
                View Reports
              </button>
            )}
          </NavLink>
        </nav>
      </header>
      <main>{children}</main>
    </>
  )
}
