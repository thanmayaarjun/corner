import { createBrowserRouter, redirect, RouterProvider, type RouteObject } from 'react-router-dom';
import { Loading } from '@/shared/components/Loading';
import { usePreferences } from '@/shared/storage/preferences';
import { ErrorPage } from './ErrorPage';
import { WebsiteLayout } from './layouts/WebsiteLayout';

/** Every page is its own chunk. Nothing under game/ loads until it is needed. */
const routes: RouteObject[] = [
  {
    element: <WebsiteLayout />, errorElement: <ErrorPage />, hydrateFallbackElement: <Loading />,
    children: [
      { index: true, lazy: () => import('@/website/pages/HomePage') },
      { path: 'start/:room?', lazy: () => import('@/website/pages/StartPage') },
      { path: 'explore', lazy: () => import('@/website/pages/ExplorePage') },
      { path: 'worlds', lazy: () => import('@/website/pages/MyWorldsPage') },
      // Pages that existed before the site dropped accounts.
      { path: 'community', loader: () => redirect('/') },
      { path: 'profile/*', loader: () => redirect('/worlds') },
      { path: 'settings', lazy: () => import('@/website/pages/SettingsPage') },
      { path: 'privacy', lazy: () => import('@/website/pages/PrivacyPage') },
      { path: 'terms', lazy: () => import('@/website/pages/TermsPage') },
      { path: 'accessibility', lazy: () => import('@/website/pages/AccessibilityPage') },
      { path: '*', lazy: () => import('@/website/pages/NotFoundPage') },
    ],
  },
  {
    errorElement: <ErrorPage />, hydrateFallbackElement: <Loading />,
    children: [
      { path: 'editor/new', lazy: () => import('@/game/editor/NewWorldPage') },
      { path: 'editor/:id', lazy: () => import('@/game/editor/EditorPage') },
      { path: 'play/:id', lazy: () => import('@/game/play/PlayPage') },
      ...(import.meta.env.DEV ? [{ path: 'dev/bake', lazy: async () => ({ Component: (await import('@/game/dev/BakePage')).default }) }] : []),
    ],
  },
];
const router = createBrowserRouter(routes);

/** The Reduced motion setting works everywhere, like the device's own. */
const applyMotion = ({ motion }: { motion: string }) => { document.documentElement.dataset.motion = motion; };
applyMotion(usePreferences.getState());
usePreferences.subscribe(applyMotion);

export const App = () => <RouterProvider router={router} />;
