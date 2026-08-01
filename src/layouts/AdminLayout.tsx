import CalendarMonthIcon from '@mui/icons-material/CalendarMonth';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import DashboardIcon from '@mui/icons-material/Dashboard';
import GroupsIcon from '@mui/icons-material/Groups';
import LogoutIcon from '@mui/icons-material/Logout';
import NotificationsNoneIcon from '@mui/icons-material/NotificationsNone';
import PersonIcon from '@mui/icons-material/Person';
import {
  Avatar,
  Box,
  Button,
  Divider,
  IconButton,
  Stack,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material';
import type { ReactNode } from 'react';
import { NavLink, useLocation } from 'react-router-dom';

type AdminLayoutProps = {
  backTo?: string;
  children: ReactNode;
  title?: string;
};

const navItems = [
  { label: 'Dashboard', path: '/admin/dashboard', icon: DashboardIcon },
  { label: 'Membros', path: '/admin/members', icon: GroupsIcon },
  { label: 'Eventos', path: '/admin/events', icon: CalendarMonthIcon },
  { label: 'Grupos', path: '/admin/groups', icon: GroupsIcon },
];

export function AdminLayout({ backTo, children, title }: AdminLayoutProps) {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const location = useLocation();

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: '#f6f8fd', display: 'flex' }}>
      {!isMobile ? (
        <Box
          component="aside"
          sx={{
            width: 280,
            bgcolor: '#eef2f7',
            borderRight: '1px solid #d9e0ea',
            px: 2.5,
            py: 3,
            display: 'flex',
            flexDirection: 'column',
            position: 'fixed',
            inset: '0 auto 0 0',
          }}
        >
          <Box>
            <Typography variant="h5" fontWeight={900} color="primary.dark" lineHeight={1.05}>
              G6 Ieadam
            </Typography>
            <Typography color="text.secondary" fontWeight={600}>
              Administração de Igreja
            </Typography>
          </Box>

          <Stack spacing={1.25} mt={6}>
            {navItems.map((item) => {
              const active =
                location.pathname === item.path ||
                (item.path === '/admin/members' && location.pathname.startsWith('/admin/members/')) ||
                (item.path === '/admin/events' && location.pathname.startsWith('/admin/events'));
              const Icon = item.icon;

              return (
                <Button
                  key={item.path}
                  component={NavLink}
                  to={item.path}
                  startIcon={<Icon />}
                  sx={{
                    position: 'relative',
                    justifyContent: 'flex-start',
                    minHeight: 42,
                    px: 2,
                    overflow: 'hidden',
                    color: active ? 'primary.dark' : '#3f464d',
                    bgcolor: active ? '#ffd978' : 'transparent',
                    fontSize: 17,
                    transition:
                      'background-color 180ms ease, color 180ms ease, transform 180ms ease, box-shadow 180ms ease',
                    '& .MuiButton-startIcon': {
                      transition: 'transform 180ms ease',
                    },
                    '&:hover': {
                      bgcolor: active ? '#ffd978' : '#e5ebf3',
                      transform: 'translateX(4px)',
                      boxShadow: active ? '0 8px 18px rgba(138, 105, 0, 0.16)' : 'none',
                    },
                    '&:hover .MuiButton-startIcon': {
                      transform: 'scale(1.08)',
                    },
                    '&:active': {
                      transform: 'translateX(2px) scale(0.99)',
                    },
                  }}
                >
                  {item.label}
                </Button>
              );
            })}
          </Stack>

          <Box mt="auto">
            <Divider sx={{ mb: 2 }} />
            <Stack direction="row" spacing={1.5} alignItems="center">
              <Avatar sx={{ bgcolor: '#bfe9fb', color: 'primary.dark', fontWeight: 800 }}>A</Avatar>
              <Box>
                <Typography fontWeight={800}>Admin Igreja</Typography>
                <Typography variant="caption" color="text.secondary">
                  Sair da conta
                </Typography>
              </Box>
            </Stack>
          </Box>
        </Box>
      ) : null}

      <Box sx={{ flex: 1, ml: { md: '280px' }, minWidth: 0 }}>
        <Box
          component="header"
          sx={{
            height: { xs: 'auto', md: 84 },
            px: { xs: 2, md: 4 },
            py: { xs: 2, md: 0 },
            borderBottom: '1px solid #e2e7ef',
            bgcolor: '#f9fbff',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 2,
            position: 'sticky',
            top: 0,
            zIndex: 10,
          }}
        >
          <Stack direction="row" spacing={1.5} alignItems="center" minWidth={0}>
            {backTo ? (
              <IconButton component={NavLink} to={backTo} aria-label="Voltar">
                <ArrowBackIcon />
              </IconButton>
            ) : null}
            <Typography variant="h4" component="h1" fontWeight={900} color="primary.dark">
              {title}
            </Typography>
          </Stack>

          <Stack direction="row" spacing={2} alignItems="center">
            <IconButton>
              <NotificationsNoneIcon />
            </IconButton>
            <Divider orientation="vertical" flexItem />
            <Avatar sx={{ bgcolor: '#0a5268' }}>
              <PersonIcon />
            </Avatar>
          </Stack>
        </Box>

        {isMobile ? (
          <Stack
            direction="row"
            spacing={1}
            sx={{ px: 2, py: 1.5, overflowX: 'auto', borderBottom: '1px solid #e2e7ef' }}
          >
            {navItems.map((item) => (
              <Button
                key={item.path}
                component={NavLink}
                to={item.path}
                variant="outlined"
                sx={{
                  transition: 'background-color 180ms ease, transform 180ms ease',
                  '&:hover': { transform: 'translateY(-2px)' },
                  '&:active': { transform: 'translateY(0) scale(0.98)' },
                }}
              >
                {item.label}
              </Button>
            ))}
            <IconButton>
              <LogoutIcon />
            </IconButton>
          </Stack>
        ) : null}

        <Box
          key={location.pathname}
          component="main"
          sx={{
            p: { xs: 2, md: 4 },
            maxWidth: 1360,
            animation: 'pageEnter 260ms ease both',
            '@keyframes pageEnter': {
              from: {
                opacity: 0,
                transform: 'translateY(10px)',
              },
              to: {
                opacity: 1,
                transform: 'translateY(0)',
              },
            },
          }}
        >
          {children}
        </Box>
      </Box>
    </Box>
  );
}
