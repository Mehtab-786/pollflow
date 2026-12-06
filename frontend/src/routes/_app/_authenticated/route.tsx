import { createFileRoute, redirect } from '@tanstack/react-router'
import AuthenticatedLayout from '../../../components/AuthenticatedLayout'

export const Route = createFileRoute('/_app/_authenticated')({
  beforeLoad: ({ context, location }) => {
    if (context.isInitialized && !context.isAuthenticated) {
      throw redirect({
        to: '/login',
        search: {
          // Save current location for redirect after login
          redirect: location.href,
        },
      })
    }
  },
  component: AuthenticatedLayout,
})
