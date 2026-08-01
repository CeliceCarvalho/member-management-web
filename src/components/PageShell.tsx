import { AppBar, Box, Container, Toolbar, Typography } from '@mui/material';
import type { PropsWithChildren } from 'react';

type PageShellProps = PropsWithChildren<{
  title: string;
}>;

export function PageShell({ children, title }: PageShellProps) {
  return (
    <Box sx={{ minHeight: '100vh', bgcolor: 'background.default' }}>
      <AppBar
        position="sticky"
        color="transparent"
        elevation={0}
        sx={{ bgcolor: '#f7f8fd', borderBottom: '1px solid #deebff' }}
      >
        <Toolbar sx={{ minHeight: { xs: 72, sm: 84 } }}>
          <Container maxWidth="md" disableGutters>
            <Typography variant="h5" component="h1" fontWeight={800} color="primary.dark">
              {title}
            </Typography>
          </Container>
        </Toolbar>
      </AppBar>

      <Container maxWidth="md" sx={{ py: { xs: 2, sm: 4 } }}>
        {children}
      </Container>
    </Box>
  );
}
