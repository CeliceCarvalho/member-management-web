import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import RefreshIcon from "@mui/icons-material/Refresh";
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Stack,
  Typography,
} from "@mui/material";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import { EventSummaryCard } from "../components/EventSummaryCard";
import { PageShell } from "../components/PageShell";
import { listEvents } from "../services/events";
import type { Event } from "../services/types";
import { findPreferredEvent } from "../utils/date";

type PreferredEvent = {
  event: Event;
  reason: string;
};

export function EventPickerPage() {
  const navigate = useNavigate();
  const [preferredEvent, setPreferredEvent] = useState<PreferredEvent | null>(
    null,
  );
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  async function loadEvents() {
    setLoading(true);
    setError(null);

    try {
      const events = await listEvents();
      setPreferredEvent(findPreferredEvent(events));
    } catch {
      setError("Não foi possível carregar os eventos.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadEvents();
  }, []);

  return (
    <PageShell title="Registrar presença">
      <Stack spacing={3}>
        <Box>
          <Typography variant="h4" component="h2" fontWeight={800} gutterBottom>
            Qual frequência você quer registrar?
          </Typography>
        </Box>

        {loading ? (
          <Stack direction="row" gap={1.5} alignItems="center">
            <CircularProgress size={24} />
            <Typography color="text.secondary">Buscando evento...</Typography>
          </Stack>
        ) : null}

        {error ? (
          <Alert
            severity="error"
            action={
              <Button
                color="inherit"
                size="small"
                startIcon={<RefreshIcon />}
                onClick={loadEvents}
              >
                Tentar de novo
              </Button>
            }
          >
            {error}
          </Alert>
        ) : null}

        {!loading && !error && preferredEvent ? (
          <Stack spacing={2}>
            <EventSummaryCard
              event={preferredEvent.event}
              label={preferredEvent.reason}
            />
            <Button
              variant="contained"
              size="large"
              endIcon={<ArrowForwardIcon />}
              onClick={() => navigate(`/attendance/${preferredEvent.event.id}`)}
              sx={{
                alignSelf: { xs: "stretch", sm: "flex-start" },
                minHeight: 56,
              }}
            >
              Registrar frequência
            </Button>
          </Stack>
        ) : null}

        {!loading && !error && !preferredEvent ? (
          <Alert severity="info">
            Nenhum evento encontrado para registrar frequência.
          </Alert>
        ) : null}
      </Stack>
    </PageShell>
  );
}
