import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import ReplayIcon from '@mui/icons-material/Replay';
import { Button, Card, CardContent, Stack, Typography } from '@mui/material';
import { useLocation, useNavigate } from 'react-router-dom';

import { PageShell } from '../components/PageShell';

type SuccessState = {
  count?: number;
  eventName?: string;
};

export function AttendanceSuccessPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const state = (location.state ?? {}) as SuccessState;

  return (
    <PageShell title="Frequência salva">
      <Card variant="outlined" sx={{ borderColor: '#c7cfd6' }}>
        <CardContent>
          <Stack spacing={2.5} alignItems="center" textAlign="center" py={{ xs: 3, sm: 5 }}>
            <CheckCircleIcon sx={{ fontSize: 72, color: 'primary.main' }} />
            <Stack spacing={1}>
              <Typography variant="h4" component="h2" fontWeight={800}>
                Presença registrada
              </Typography>
              <Typography color="text.secondary">
                {state.eventName
                  ? `A frequência de ${state.eventName} foi salva com sucesso.`
                  : 'A frequência foi salva com sucesso.'}
              </Typography>
              {typeof state.count === 'number' ? (
                <Typography color="primary.dark" fontWeight={800}>
                  {state.count} pessoas selecionadas
                </Typography>
              ) : null}
            </Stack>
            <Button
              variant="contained"
              size="large"
              startIcon={<ReplayIcon />}
              onClick={() => navigate('/')}
              sx={{ minHeight: 56, px: 4 }}
            >
              Registrar outra frequência
            </Button>
          </Stack>
        </CardContent>
      </Card>
    </PageShell>
  );
}
