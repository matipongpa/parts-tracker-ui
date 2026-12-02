import { QueryClientProvider } from '@tanstack/react-query';
import { Navigate, Route, Routes } from 'react-router-dom';

import { AppShell } from '@/components/layout/AppShell';
import { AuthProvider } from '@/features/auth';
import { LoginPage } from '@/features/auth';
import { ProtectedRoute } from '@/features/auth';
import { RegisterPage } from '@/features/auth';
import { ImportPage } from '@/features/import';
import { PartsPage } from '@/features/parts';
import type { QueryClient } from '@tanstack/react-query';
import type { ReactElement } from 'react';

export function App({ queryClient }: { queryClient: QueryClient }): ReactElement {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route element={<ProtectedRoute />}>
            <Route element={<AppShell />}>
              <Route path="/parts" element={<PartsPage />} />
              <Route path="/import" element={<ImportPage />} />
            </Route>
          </Route>
          <Route path="*" element={<Navigate to="/parts" replace />} />
        </Routes>
      </AuthProvider>
    </QueryClientProvider>
  );
}
