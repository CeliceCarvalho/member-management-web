import AddCircleOutlineIcon from "@mui/icons-material/AddCircleOutline";
import CalendarMonthIcon from "@mui/icons-material/CalendarMonth";
import AccessTimeIcon from "@mui/icons-material/AccessTime";
import LocationOnOutlinedIcon from "@mui/icons-material/LocationOnOutlined";
import MoreVertIcon from "@mui/icons-material/MoreVert";
import SearchIcon from "@mui/icons-material/Search";
import {
  Alert,
  Avatar,
  Box,
  Button,
  ButtonGroup,
  Card,
  Chip,
  IconButton,
  InputAdornment,
  Menu,
  MenuItem,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

import { AdminLayout } from "../../layouts/AdminLayout";
import { ListPageSkeleton } from "../../components/LoadingSkeletons";
import { listEventsPage, updateEvent } from "../../services/events";
import { listGroups } from "../../services/groups";
import { getEventMonthlySummary } from "../../services/reports";
import type { EventMonthlySummary } from "../../services/reports";
import type { Event, Group } from "../../services/types";
import { formatTimeRange } from "../../utils/date";

function formatDateInput(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function addDays(date: Date, days: number) {
  const nextDate = new Date(date);
  nextDate.setDate(date.getDate() + days);
  return nextDate;
}

const defaultDateFrom = formatDateInput(addDays(new Date(), -30));

export function EventsCalendarPage() {
  const navigate = useNavigate();
  const [events, setEvents] = useState<Event[]>([]);
  const [groups, setGroups] = useState<Group[]>([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("SCHEDULED");
  const [groupId, setGroupId] = useState("all");
  const [dateFrom, setDateFrom] = useState(defaultDateFrom);
  const [dateTo, setDateTo] = useState("");
  const [menuAnchor, setMenuAnchor] = useState<HTMLElement | null>(null);
  const [menuEvent, setMenuEvent] = useState<Event | null>(null);
  const [summary, setSummary] = useState<EventMonthlySummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function load() {
      setLoading(true);
      setError(null);
      try {
        const loadedEvents = await listEventsPage({
            page_size: 200,
            search: search || undefined,
            status: status === "all" ? undefined : status,
            group_id: groupId === "all" ? undefined : groupId,
            date_from: dateFrom || undefined,
            date_to: dateTo || undefined,
        });
        const [loadedGroups, loadedSummary] = await Promise.all([
          listGroups().catch(() => []),
          getEventMonthlySummary().catch(() => null),
        ]);
        setEvents(loadedEvents.items);
        setGroups(loadedGroups);
        setSummary(loadedSummary);
      } catch {
        setError("Não foi possível carregar os eventos.");
      } finally {
        setLoading(false);
      }
    }

    void load();
  }, [dateFrom, dateTo, groupId, search, status]);

  const groupById = useMemo(
    () => new Map(groups.map((group) => [group.id, group.name])),
    [groups],
  );
  const eventChangePercent = summary?.total_events_change_percent ?? 0;
  const eventChangePrefix = eventChangePercent > 0 ? "+" : "";

  async function handleCancelEvent(event: Event) {
    if (!window.confirm(`Cancelar ${event.name}?`)) {
      return;
    }

    const updatedEvent = await updateEvent(event.id, { status: 'CANCELLED' });
    setEvents((current) => current.map((item) => (item.id === updatedEvent.id ? updatedEvent : item)));
  }

  return (
    <AdminLayout title="Calendário de Eventos">
      <Stack spacing={3}>
        <Stack direction={{ xs: "column", lg: "row" }} spacing={3}>
          <MetricCard
            title="Total de Eventos (Mês)"
            value={(summary?.total_events ?? 0).toString()}
            helper={`${eventChangePrefix}${eventChangePercent}% vs mês anterior`}
          />
          <MetricCard
            title="Média de Presença"
            value={`${summary?.average_attendance_rate ?? 0}%`}
            helper="Engajamento"
          />
          <Card sx={{ flex: 1, p: 3, bgcolor: "#1f6d83", color: "#d5f1fa" }}>
            <Typography textTransform="uppercase" fontWeight={800}>
              Próximo grande evento
            </Typography>
            <Typography variant="h5" fontWeight={900} mt={2}>
              {events[0]?.name ?? "Nenhum evento"}
            </Typography>
            <Typography>
              {events[0]
                ? formatTimeRange(events[0].start_time, events[0].end_time)
                : "Sem horário"}
            </Typography>
          </Card>
        </Stack>

        <Stack
          direction={{ xs: "column", lg: "row" }}
          spacing={2}
          alignItems={{ lg: "center" }}
        >
          <TextField
            placeholder="Buscar eventos..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            sx={{ flex: 1 }}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon />
                </InputAdornment>
              ),
            }}
          />
          <Button
            variant="contained"
            size="large"
            startIcon={<AddCircleOutlineIcon />}
            onClick={() => navigate("/admin/events/new")}
            sx={{ minWidth: 190 }}
          >
            Novo Evento
          </Button>
        </Stack>

        <Card variant="outlined" sx={{ p: 2 }}>
          <Stack spacing={2}>
            <Stack
              direction={{ xs: "column", md: "row" }}
              spacing={2}
              alignItems={{ md: "center" }}
            >
              <TextField
                label="Data inicial"
                type="date"
                value={dateFrom}
                onChange={(event) => setDateFrom(event.target.value)}
                sx={{ minWidth: 180 }}
                InputLabelProps={{ shrink: true }}
              />
              <TextField
                label="Data final"
                type="date"
                value={dateTo}
                onChange={(event) => setDateTo(event.target.value)}
                sx={{ minWidth: 180 }}
                InputLabelProps={{ shrink: true }}
              />
              <TextField
                select
                label="Categoria/Grupo"
                value={groupId}
                onChange={(event) => setGroupId(event.target.value)}
                sx={{ minWidth: 240 }}
              >
                <MenuItem value="all">Todos os Grupos</MenuItem>
                {groups.map((group) => (
                  <MenuItem key={group.id} value={group.id}>
                    {group.name}
                  </MenuItem>
                ))}
              </TextField>
            </Stack>
            <ButtonGroup sx={{ justifyContent: "flex-start", flexWrap: "wrap" }}>
              <Button
                variant={status === "all" ? "contained" : "outlined"}
                onClick={() => setStatus("all")}
              >
                Todos
              </Button>
              <Button
                variant={status === "SCHEDULED" ? "contained" : "outlined"}
                onClick={() => setStatus("SCHEDULED")}
              >
                Agendados
              </Button>
              <Button
                variant={status === "IN_PROGRESS" ? "contained" : "outlined"}
                onClick={() => setStatus("IN_PROGRESS")}
              >
                Em Andamento
              </Button>
              <Button
                variant={status === "COMPLETED" ? "contained" : "outlined"}
                onClick={() => setStatus("COMPLETED")}
              >
                Concluídos
              </Button>
              <Button
                variant={status === "CANCELLED" ? "contained" : "outlined"}
                onClick={() => setStatus("CANCELLED")}
              >
                Cancelados
              </Button>
              <Button
                variant={status === "PENDING_REGISTRATION" ? "contained" : "outlined"}
                onClick={() => setStatus("PENDING_REGISTRATION")}
              >
                Pendentes
              </Button>
            </ButtonGroup>
          </Stack>
        </Card>

        {loading ? <ListPageSkeleton /> : null}
        {error ? <Alert severity="error">{error}</Alert> : null}

        {!loading && !error ? (
          <Stack spacing={2}>
            {events.map((event) => (
              <Card
                key={event.id}
                variant="outlined"
                onClick={() => navigate(`/admin/events/${event.id}`)}
                sx={{ p: 2.5, borderColor: "#c7cfd6", cursor: 'pointer' }}
              >
                <Stack
                  direction={{ xs: "column", md: "row" }}
                  spacing={2.5}
                  alignItems={{ md: "center" }}
                >
                  <Box
                    sx={{
                      width: 72,
                      height: 72,
                      borderRadius: 2,
                      bgcolor: "#deebff",
                      display: "grid",
                      placeItems: "center",
                      flexShrink: 0,
                    }}
                  >
                    <Box textAlign="center">
                      <Typography fontWeight={900}>
                        {new Date(`${event.date}T00:00:00`)
                          .toLocaleDateString("pt-BR", { month: "short" })
                          .replace(".", "")
                          .toUpperCase()}
                      </Typography>
                      <Typography variant="h5" fontWeight={900}>
                        {new Date(`${event.date}T00:00:00`).getDate()}
                      </Typography>
                    </Box>
                  </Box>

                  <Box flex={1}>
                    <Stack
                      direction="row"
                      spacing={1.5}
                      flexWrap="wrap"
                      alignItems="center"
                    >
                      <Typography variant="h5" fontWeight={900}>
                        {event.name}
                      </Typography>
                      <Chip
                        label={
                          (event.group_ids ?? [])
                            .map((id) => groupById.get(id))
                            .filter(Boolean)[0] ?? "Geral"
                        }
                        sx={{
                          bgcolor: "#deebff",
                          color: "#8a6900",
                          fontWeight: 800,
                        }}
                      />
                    </Stack>
                    <Stack
                      direction="row"
                      spacing={2}
                      color="text.secondary"
                      mt={0.5}
                      flexWrap="wrap"
                    >
                      <Typography>
                        <AccessTimeIcon fontSize="inherit" />{" "}
                        {formatTimeRange(event.start_time, event.end_time)}
                      </Typography>
                      <Typography>
                        <LocationOnOutlinedIcon fontSize="inherit" />{" "}
                        {event.location ?? "Local não informado"}
                      </Typography>
                    </Stack>
                  </Box>

                  <Stack direction="row" spacing={1} alignItems="center">
                    <Chip
                      label={
                        event.status === "IN_PROGRESS"
                          ? "Em Andamento"
                          : event.status === "COMPLETED"
                            ? "Concluído"
                            : "Agendado"
                      }
                      sx={{
                        bgcolor:
                          event.status === "IN_PROGRESS"
                            ? "#d8f8e4"
                            : "#edf3ff",
                        fontWeight: 800,
                      }}
                    />
                    <Avatar sx={{ bgcolor: "primary.dark" }}>
                      {(event.attendance_member_ids ?? []).length}
                    </Avatar>
                    <IconButton
                      onClick={(clickEvent) => {
                        clickEvent.stopPropagation();
                        setMenuAnchor(clickEvent.currentTarget);
                        setMenuEvent(event);
                      }}
                    >
                      <MoreVertIcon />
                    </IconButton>
                  </Stack>
                </Stack>
              </Card>
            ))}
          </Stack>
        ) : null}

        <Menu
          anchorEl={menuAnchor}
          open={Boolean(menuAnchor)}
          onClose={() => {
            setMenuAnchor(null);
            setMenuEvent(null);
          }}
        >
          <MenuItem
            onClick={() => {
              if (menuEvent) {
                navigate(`/admin/events/${menuEvent.id}`);
              }
              setMenuAnchor(null);
              setMenuEvent(null);
            }}
          >
            Ver detalhes
          </MenuItem>
          <MenuItem
            onClick={() => {
              if (menuEvent) {
                navigate(`/admin/events/${menuEvent.id}/edit`);
              }
              setMenuAnchor(null);
              setMenuEvent(null);
            }}
          >
            Editar evento
          </MenuItem>
          <MenuItem
            onClick={() => {
              if (menuEvent) {
                navigate(`/admin/events/${menuEvent.id}/attendance`);
              }
              setMenuAnchor(null);
              setMenuEvent(null);
            }}
          >
            Registrar presença
          </MenuItem>
          <MenuItem
            sx={{ color: 'error.main' }}
            onClick={async () => {
              if (menuEvent) {
                await handleCancelEvent(menuEvent);
              }
              setMenuAnchor(null);
              setMenuEvent(null);
            }}
          >
            Cancelar evento
          </MenuItem>
        </Menu>
      </Stack>
    </AdminLayout>
  );
}

function MetricCard({
  helper,
  title,
  value,
}: {
  helper: string;
  title: string;
  value: string;
}) {
  return (
    <Card variant="outlined" sx={{ flex: 1, p: 3, borderColor: "#c7cfd6" }}>
      <Typography
        textTransform="uppercase"
        color="text.secondary"
        fontWeight={800}
      >
        {title}
      </Typography>
      <Stack direction="row" spacing={1.5} alignItems="baseline" mt={2}>
        <Typography variant="h3" color="primary.dark" fontWeight={900}>
          {value}
        </Typography>
        <Typography color="#8a6900" fontWeight={800}>
          {helper}
        </Typography>
      </Stack>
    </Card>
  );
}

