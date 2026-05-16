import { Outlet, Link as RouterLink, useLocation } from 'react-router-dom';
import {
  AppBar,
  Box,
  Button,
  Container,
  Link,
  Toolbar,
  Typography,
} from '@mui/material';
import FlightTakeoffIcon from '@mui/icons-material/FlightTakeoff';
import AdminPanelSettingsIcon from '@mui/icons-material/AdminPanelSettings';
import { useAuth } from '../context/AuthContext';

export default function Layout() {
  const { isAuthenticated, username, logout } = useAuth();
  const location = useLocation();
  const isAdminArea = location.pathname.startsWith('/admin');

  return (
    <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <AppBar position="static" elevation={0} sx={{ bgcolor: 'primary.main' }}>
        <Toolbar>
          <FlightTakeoffIcon sx={{ mr: 1 }} />
          <Typography
            component={RouterLink}
            to="/"
            variant="h6"
            sx={{ flexGrow: 1, color: 'inherit', textDecoration: 'none', fontWeight: 700 }}
          >
            FlyTicket
          </Typography>

          {!isAdminArea && (
            <Button color="inherit" component={RouterLink} to="/admin/login" startIcon={<AdminPanelSettingsIcon />}>
              Admin
            </Button>
          )}

          {isAuthenticated && isAdminArea && (
            <>
              <Typography variant="body2" sx={{ mr: 2 }}>
                {username}
              </Typography>
              <Button color="inherit" component={RouterLink} to="/">
                Ana Sayfa
              </Button>
              <Button color="inherit" onClick={logout}>
                Çıkış
              </Button>
            </>
          )}
        </Toolbar>
      </AppBar>

      <Box
        component="main"
        sx={{
          flex: 1,
          py: 4,
          background: isAdminArea
            ? 'background.default'
            : 'linear-gradient(180deg, #e8f4fc 0%, #f0f4f8 40%)',
        }}
      >
        <Container maxWidth="lg">
          <Outlet />
        </Container>
      </Box>

      <Box component="footer" sx={{ py: 2, textAlign: 'center', bgcolor: 'primary.dark' }}>
        <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.8)' }}>
          © {new Date().getFullYear()} FlyTicket — Üniversite Final Projesi
        </Typography>
        <Link component={RouterLink} to="/" variant="caption" sx={{ color: 'rgba(255,255,255,0.6)' }}>
          flyticket.local
        </Link>
      </Box>
    </Box>
  );
}
