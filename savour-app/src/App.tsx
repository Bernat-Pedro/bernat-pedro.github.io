import { lazy, Suspense } from 'react'
import { createBrowserRouter, Outlet, RouterProvider } from 'react-router-dom'
import { QueryClientProvider } from '@tanstack/react-query'
import { Toaster } from 'sonner'
import { AuthProvider } from '@/context/AuthContext'
import { isSupabaseConfigured } from '@/lib/supabase'
import { queryClient } from '@/lib/queryClient'
import { AppLayout } from '@/components/layout/AppLayout'
import { GuestRoute, ProtectedRoute } from '@/routes/ProtectedRoute'
import { HomePage } from '@/pages/HomePage'
import { NotFoundPage, RouteErrorPage, SetupRequiredPage } from '@/pages/SystemPages'
import { PageLoader } from '@/components/ui/Feedback'

// Pages load on demand so the first visit stays quick.
const LoginPage = lazy(() => import('@/pages/auth/LoginPage').then((m) => ({ default: m.LoginPage })))
const SignupPage = lazy(() => import('@/pages/auth/SignupPage').then((m) => ({ default: m.SignupPage })))
const ForgotPasswordPage = lazy(() => import('@/pages/auth/PasswordPages').then((m) => ({ default: m.ForgotPasswordPage })))
const ResetPasswordPage = lazy(() => import('@/pages/auth/PasswordPages').then((m) => ({ default: m.ResetPasswordPage })))
const ExplorePage = lazy(() => import('@/pages/ExplorePage').then((m) => ({ default: m.ExplorePage })))
const CategoriesPage = lazy(() => import('@/pages/CategoriesPage').then((m) => ({ default: m.CategoriesPage })))
const RecipeDetailPage = lazy(() => import('@/pages/RecipeDetailPage').then((m) => ({ default: m.RecipeDetailPage })))
const CreateRecipePage = lazy(() => import('@/pages/RecipeEditorPages').then((m) => ({ default: m.CreateRecipePage })))
const EditRecipePage = lazy(() => import('@/pages/RecipeEditorPages').then((m) => ({ default: m.EditRecipePage })))
const SavedPage = lazy(() => import('@/pages/SavedPage').then((m) => ({ default: m.SavedPage })))
const MyRecipesPage = lazy(() => import('@/pages/MyRecipesPage').then((m) => ({ default: m.MyRecipesPage })))
const ProfilePage = lazy(() => import('@/pages/ProfilePage').then((m) => ({ default: m.ProfilePage })))
const FridgePage = lazy(() => import('@/pages/FridgePage').then((m) => ({ default: m.FridgePage })))
const SettingsPage = lazy(() => import('@/pages/SettingsPage').then((m) => ({ default: m.SettingsPage })))

function Providers() {
  return (
    <AuthProvider>
      <Suspense fallback={<PageLoader />}>
        <Outlet />
      </Suspense>
      <Toaster
        position="bottom-center"
        offset={88}
        toastOptions={{
          classNames: {
            toast: '!rounded-2xl !border-cream-200 !bg-white !font-sans !text-[15px] !text-charcoal !shadow-lift',
            success: '[&_[data-icon]]:!text-forest-600',
            error: '[&_[data-icon]]:!text-terracotta-600',
          },
        }}
      />
    </AuthProvider>
  )
}

const router = createBrowserRouter([
  {
    element: <Providers />,
    errorElement: <RouteErrorPage />,
    children: [
      { path: '/login', element: <GuestRoute><LoginPage /></GuestRoute> },
      { path: '/signup', element: <GuestRoute><SignupPage /></GuestRoute> },
      { path: '/forgot-password', element: <ForgotPasswordPage /> },
      { path: '/reset-password', element: <ResetPasswordPage /> },
      {
        element: <AppLayout />,
        children: [
          { path: '/', element: <HomePage /> },
          { path: '/explore', element: <ExplorePage /> },
          { path: '/categories', element: <CategoriesPage /> },
          { path: '/fridge', element: <FridgePage /> },
          { path: '/recipes/:slug', element: <RecipeDetailPage /> },
          { path: '/cooks/:username', element: <ProfilePage /> },
          { path: '/create', element: <ProtectedRoute><CreateRecipePage /></ProtectedRoute> },
          { path: '/recipes/:slug/edit', element: <ProtectedRoute><EditRecipePage /></ProtectedRoute> },
          { path: '/saved', element: <ProtectedRoute><SavedPage /></ProtectedRoute> },
          { path: '/my-recipes', element: <ProtectedRoute><MyRecipesPage /></ProtectedRoute> },
          { path: '/settings', element: <ProtectedRoute><SettingsPage /></ProtectedRoute> },
          { path: '*', element: <NotFoundPage /> },
        ],
      },
    ],
  },
], { basename: import.meta.env.BASE_URL.replace(/\/$/, '') || '/' })

export default function App() {
  if (!isSupabaseConfigured) return <SetupRequiredPage />
  return (
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>
  )
}
