import { Navigate, Outlet } from 'react-router-dom';
import useAuthStore from '../../store/authStore';

const AdminRoute = () => {
  const { user } = useAuthStore();

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (user.role === 'ADMIN' || user.sellerStatus === 'APPROVED') {
    return <Outlet />;
  }

  return <Navigate to="/apply-seller" replace />;
};

export default AdminRoute;
