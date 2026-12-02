// Public API of the auth feature. Code outside src/features/auth imports from here only.
export { AuthProvider, useAuth } from '@/features/auth/AuthContext';
export { LoginPage } from '@/features/auth/LoginPage';
export { ProtectedRoute } from '@/features/auth/ProtectedRoute';
export { RegisterPage } from '@/features/auth/RegisterPage';
