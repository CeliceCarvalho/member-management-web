import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import DashboardIcon from '@mui/icons-material/Dashboard';
import GroupsIcon from '@mui/icons-material/Groups';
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
  Tooltip,
  useMediaQuery,
  useTheme,
} from '@mui/material';
import { useState, type ReactNode } from 'react';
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
  const [collapsed, setCollapsed] = useState(() => {
    try { return sessionStorage.getItem('sidebarCollapsed') === 'true'; } catch { return false; }
  });
  const sidebarWidth = collapsed ? 80 : 280;
  function toggleSidebar() {
    const next = !collapsed;
    setCollapsed(next);
    try { sessionStorage.setItem('sidebarCollapsed', String(next)); } catch { /* Storage may be disabled. */ }
  }
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const location = useLocation();
  const parentPath = location.pathname.replace(/\/+$/, '').split('/').slice(0, -1).join('/');
  const backDestination = backTo ?? (parentPath === '/admin' ? undefined : parentPath || undefined);

  return (
    <Box sx={{ minHeight: '100dvh', bgcolor: '#f6f8fd', display: 'flex' }}>
      {!isMobile ? (
        <Box
          component="aside"
          id="admin-sidebar"
          sx={{
            width: sidebarWidth,
            transition: 'width 180ms ease',
            bgcolor: '#eef2f7',
            borderRight: '1px solid #d9e0ea',
            px: collapsed ? 1.5 : 2.5,
            py: 3,
            display: 'flex',
            flexDirection: 'column',
            position: 'fixed',
            inset: '0 auto 0 0',
          }}
        >
          <Stack direction={collapsed ? 'column' : 'row'} spacing={1} alignItems="center" justifyContent="space-between">
            <Box>
              <Typography variant="h5" fontWeight={900} color="primary.dark" lineHeight={1.05}>
                {collapsed ? 'G6' : 'G6 Ieadam'}
              </Typography>
              {!collapsed ? <Typography color="text.secondary" fontWeight={600}>Administração de Igreja</Typography> : null}
            </Box>
            <Tooltip title={collapsed ? 'Expandir menu lateral' : 'Recolher menu lateral'}>
              <IconButton aria-label={collapsed ? 'Expandir menu lateral' : 'Recolher menu lateral'} aria-expanded={!collapsed}
                aria-controls="admin-sidebar" onClick={toggleSidebar}>
                {collapsed ? <ChevronRightIcon /> : <ChevronLeftIcon />}
              </IconButton>
            </Tooltip>
          </Stack>

          <Stack spacing={1.25} mt={6}>
            {navItems.map((item) => {
              const active =
                location.pathname === item.path ||
                (item.path === '/admin/members' && location.pathname.startsWith('/admin/members/')) ||
                (item.path === '/admin/events' && location.pathname.startsWith('/admin/events'));
              const Icon = item.icon;

              return (
                <Tooltip key={item.path} title={collapsed ? item.label : ''} placement="right">
                <Button
                  aria-label={item.label}
                  component={NavLink}
                  to={item.path}
                  startIcon={<Icon />}
                  sx={{
                    position: 'relative',
                    justifyContent: collapsed ? 'center' : 'flex-start',
                    minWidth: 0,
                    minHeight: 42,
                    px: collapsed ? 1 : 2,
                    overflow: 'hidden',
                    color: active ? 'primary.dark' : '#3f464d',
                    bgcolor: active ? '#ffd978' : 'transparent',
                    fontSize: 17,
                    transition:
                      'background-color 180ms ease, color 180ms ease, transform 180ms ease, box-shadow 180ms ease',
                    '& .MuiButton-startIcon': {
                      mr: collapsed ? 0 : 1, ml: collapsed ? 0 : undefined,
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
                  {collapsed ? null : item.label}
                </Button>
                </Tooltip>
              );
            })}
          </Stack>

          <Box mt="auto">
            <Divider sx={{ mb: 2 }} />
            <Stack direction="row" spacing={1.5} alignItems="center">
              <Avatar sx={{ bgcolor: '#bfe9fb', color: 'primary.dark', fontWeight: 800 }}>A</Avatar>
              <Box sx={{ display: collapsed ? 'none' : 'block' }}>
                <Typography fontWeight={800}>Admin Igreja</Typography>
                <Typography variant="caption" color="text.secondary">
                  Sair da conta
                </Typography>
              </Box>
            </Stack>
          </Box>
        </Box>
      ) : null}

      <Box sx={{ flex: 1, ml: { md: `${sidebarWidth}px` }, minWidth: 0, transition: 'margin-left 180ms ease' }}>
        <Box
          component="header"
          sx={{
            height: { xs: 'auto', md: 84 },
            px: { xs: 2, md: 4 },
            py: { xs: 1.5, md: 0 },
            borderBottom: '1px solid #e2e7ef',
            bgcolor: '#f9fbff',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 1,
            position: 'sticky',
            top: 0,
            zIndex: 10,
          }}
        >
          <Stack direction="row" spacing={1.5} alignItems="center" minWidth={0}>
            {backDestination ? (
              <IconButton component={NavLink} to={backDestination} aria-label="Voltar">
                <ArrowBackIcon />
              </IconButton>
            ) : null}
            <Typography variant="h4" component="h1" fontWeight={900} color="primary.dark" sx={{ overflowWrap: 'anywhere' }}>
              {title}
            </Typography>
          </Stack>

          <Stack direction="row" spacing={{ xs: 1, sm: 2 }} alignItems="center" sx={{ flexShrink: 0 }}>
            <IconButton aria-label="Notificações" sx={{ display: { xs: 'none', sm: 'inline-flex' } }}>
              <NotificationsNoneIcon />
            </IconButton>
            <Divider orientation="vertical" flexItem sx={{ display: { xs: 'none', sm: 'block' } }} />
            <Avatar sx={{ bgcolor: '#0a5268', width: { xs: 32, sm: 40 }, height: { xs: 32, sm: 40 } }}>
              <PersonIcon />
            </Avatar>
          </Stack>
        </Box>

        {isMobile ? (
          <Stack
            component="nav"
            aria-label="Navegação principal"
            direction="row"
            sx={{ position: 'fixed', bottom: 0, left: 0, right: 0, zIndex: theme.zIndex.appBar,
              bgcolor: 'background.paper', borderTop: '1px solid #e2e7ef',
              px: 1, pt: 0.5, pb: 'max(4px, env(safe-area-inset-bottom))' }}
          >
            {navItems.map((item) => {
              const active = location.pathname === item.path || location.pathname.startsWith(`${item.path}/`)
                || (item.path === '/admin/members' && location.pathname === '/admin');
              const Icon = item.icon;
              return (
              <Button
                key={item.path}
                component={NavLink}
                to={item.path}
                aria-current={active ? 'page' : undefined}
                sx={{
                  flex: 1, minWidth: 0, minHeight: 56, px: 0.5, gap: 0.25, flexDirection: 'column',
                  fontSize: 12, whiteSpace: 'nowrap', color: active ? 'primary.dark' : 'text.secondary',
                  bgcolor: active ? '#fff4cf' : 'transparent',
                }}
              >
                <Icon fontSize="small" />
                {item.label}
              </Button>
              );
            })}
          </Stack>
        ) : null}

        <Box
          key={location.pathname}
          component="main"
          sx={{
            p: { xs: 2, md: 4 },
            pb: { xs: 'calc(88px + env(safe-area-inset-bottom))', md: 4 },
            maxWidth: 1360,
            width: '100%',
            mx: /\/(new|edit)\/?$/.test(location.pathname) ? 0 : 'auto',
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
