import type { RouteObject } from 'react-router';

import { lazy, Suspense } from 'react';
import { Outlet } from 'react-router-dom';
import { varAlpha } from 'minimal-shared/utils';

import Box from '@mui/material/Box';
import LinearProgress, { linearProgressClasses } from '@mui/material/LinearProgress';

import { DashboardLayout } from 'src/layouts/dashboard';
import { StudentCreate } from 'src/pages/Students/create';

import { PublicRoute } from './public-route';
import { PrivateRoute } from './private-route';
import { CourseCreate } from 'src/pages/Courses/create';
import { EnrollmentCreate } from 'src/pages/Enrollment/create';

// ----------------------------------------------------------------------

export const DashboardPage = lazy(() => import('src/pages/dashboard'));
export const BlogPage = lazy(() => import('src/pages/blog'));
export const StudentsPage = lazy(() => import('src/pages/Students'));
export const CoursesPage = lazy(() => import('src/pages/Courses'));
export const EnrollmentPage = lazy(() => import('src/pages/Enrollment'));
export const SignInPage = lazy(() => import('src/pages/sign-in'));
export const ProductsPage = lazy(() => import('src/pages/products'));
export const Page404 = lazy(() => import('src/pages/page-not-found'));

const renderFallback = () => (
  <Box
    sx={{
      display: 'flex',
      flex: '1 1 auto',
      alignItems: 'center',
      justifyContent: 'center',
    }}
  >
    <LinearProgress
      sx={{
        width: 1,
        maxWidth: 320,
        bgcolor: (theme) => varAlpha(theme.vars.palette.text.primaryChannel, 0.16),
        [`& .${linearProgressClasses.bar}`]: { bgcolor: 'text.primary' },
      }}
    />
  </Box>
);
export const routesSection: RouteObject[] = [
  {
    element: (
      <DashboardLayout>
        <Suspense fallback={renderFallback()}>
          <Outlet />
        </Suspense>
      </DashboardLayout>
    ),
    children: [
      { index: true, element: <PrivateRoute><DashboardPage /></PrivateRoute> },
      { path: 'blog', element: <BlogPage /> },

      { 
        path: 'students', 
        element: (
          <PrivateRoute>
            <StudentsPage />
          </PrivateRoute>
        ) 
      },

      { 
        path: 'students/new', 
        element: (
          <PrivateRoute>
            <StudentCreate />
          </PrivateRoute>
        ) 
      },

      { 
        path: 'students/edit/:id', 
        element: (
          <PrivateRoute>
            <StudentCreate />
          </PrivateRoute>
        ) 
      },

      { 
        path: 'products', 
        element: (
          <PrivateRoute>
            <ProductsPage />
          </PrivateRoute>
        ) 
      },

       { 
        path: 'courses', 
        element: (
          <PrivateRoute>
            <CoursesPage />
          </PrivateRoute>
        ) 
      },

        { 
        path: 'courses/new', 
        element: (
          <PrivateRoute>
            <CourseCreate />
          </PrivateRoute>
        ) 
      },
       { 
        path: 'courses/edit/:id', 
        element: (
          <PrivateRoute>
            <CourseCreate />
          </PrivateRoute>
        ) 
      },
       { 
        path: 'enrollments', 
        element: (
          <PrivateRoute>
            <EnrollmentPage />
          </PrivateRoute>
        ) 
      },
       { 
        path: 'enrollments/new', 
        element: (
          <PrivateRoute>
            <EnrollmentCreate />
          </PrivateRoute>
        ) 
      },
    ],
  },
  {
    path: 'sign-in',
    element: (
      <PublicRoute>
        <SignInPage />
      </PublicRoute>
    ),
  },
  { path: '404', element: <Page404 /> },
  { path: '*', element: <Page404 /> },
];
