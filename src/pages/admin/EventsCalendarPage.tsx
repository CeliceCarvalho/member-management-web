import AddCircleOutlineIcon from "@mui/icons-material/AddCircleOutline";
import CalendarMonthIcon from "@mui/icons-material/CalendarMonth";
import ChevronLeftIcon from "@mui/icons-material/ChevronLeft";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";
import MoreVertIcon from "@mui/icons-material/MoreVert";
import SearchIcon from "@mui/icons-material/Search";
import {
  Alert,
  Box,
  Button,
  ButtonGroup,
  ButtonBase,
  Card,
  Chip,
  ClickAwayListener,
  IconButton,
  InputAdornment,
  Menu,
  MenuItem,
  Skeleton,
  Stack,
  TextField,
  Typography,
  Tooltip,
} from "@mui/material";
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

import { AdminLayout } from "../../layouts/AdminLayout";
import { ConfirmationDialog } from "../../components/ConfirmationDialog";
import { listEventsPage, updateEvent } from "../../services/events";
import { listGroups } from "../../services/groups";
import { getEventMonthlySummary } from "../../services/reports";
import type { EventMonthlySummary } from "../../services/reports";
import type { Event, Group } from "../../services/types";
import { formatTimeRange } from "../../utils/date";

import { addDays, addMonths, calendarDays, dateKey, periodStart, todayInManaus } from "../../utils/calendar";
import type { CalendarView } from "../../utils/calendar";

const statusStyles: Record<string, { label: string; background: string; color: string }> = {
  SCHEDULED: { label: "Agendado", background: "#e2f2fb", color: "#00566f" },
  IN_PROGRESS: { label: "Em andamento", background: "#fff3cd", color: "#785500" },
  COMPLETED: { label: "Concluído", background: "#e1f4e8", color: "#246440" },
  CANCELLED: { label: "Cancelado", background: "#fde8e8", color: "#a02b37" },
  PENDING_REGISTRATION: { label: "Pendente", background: "#eee8fa", color: "#68419a" },
};
const dayNames = ["Seg", "Ter", "Qua", "Qui", "Sex", "Sáb", "Dom"];

export function EventsCalendarPage() {
  const navigate = useNavigate();
  const [events, setEvents] = useState<Event[]>([]);
  const [nextEvent, setNextEvent] = useState<Event | null>(null);
  const [nextEventRefresh, setNextEventRefresh] = useState(0);
  const [groups, setGroups] = useState<Group[]>([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [groupId, setGroupId] = useState("all");
  const [view, setView] = useState<CalendarView>("week");
  const [selectedDate, setSelectedDate] = useState(todayInManaus);
  const today = todayInManaus();
  const todayKey = dateKey(today);
  const limit = addMonths(today, 3);
  const days = calendarDays(selectedDate, view);
  const dateFrom = dateKey(days[0]);
  const dateTo = dateKey(days[days.length - 1] > limit ? limit : days[days.length - 1]);
  const nextDate = view === "week" ? addDays(selectedDate, 7) : addMonths(selectedDate, 1);
  const canAdvance = periodStart(nextDate, view) <= limit;
  const heading = view === "month"
    ? selectedDate.toLocaleDateString("pt-BR", { month: "long", year: "numeric" })
    : `${days[0].toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" })} – ${days[6].toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" })}`;
  const [menuAnchor, setMenuAnchor] = useState<HTMLElement | null>(null);
  const [menuEvent, setMenuEvent] = useState<Event | null>(null);
  const [eventToCancel, setEventToCancel] = useState<Event | null>(null);
  const [summary, setSummary] = useState<EventMonthlySummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    listEventsPage({ page_size: 1, status: "SCHEDULED", date_from: todayKey })
      .then((result) => { if (active) setNextEvent(result.items[0] ?? null); })
      .catch(() => { if (active) setNextEvent(null); });
    return () => { active = false; };
  }, [todayKey, nextEventRefresh]);

  useEffect(() => {
    let active = true;
    Promise.all([
      listGroups().catch(() => []),
      getEventMonthlySummary().catch(() => null),
    ]).then(([loadedGroups, loadedSummary]) => {
      if (!active) return;
      setGroups(loadedGroups);
      setSummary(loadedSummary);
    });
    return () => { active = false; };
  }, [todayKey, nextEventRefresh]);

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      setError(null);
      try {
        const loadedEvents: Event[] = [];
        let page = 1;
        while (active) {
          const result = await listEventsPage({
            page, page_size: 200,
            search: search || undefined,
            status: status === "all" ? undefined : status,
            group_id: groupId === "all" ? undefined : groupId,
            date_from: dateFrom, date_to: dateTo,
          });
          loadedEvents.push(...result.items);
          if (loadedEvents.length >= result.total || result.items.length === 0) break;
          page += 1;
        }
        if (!active) return;
        setEvents(loadedEvents);
      } catch {
        if (active) setError("Não foi possível carregar os eventos.");
      } finally {
        if (active) setLoading(false);
      }
    }

    void load();
    return () => { active = false; };
  }, [dateFrom, dateTo, groupId, search, status]);

  const groupById = useMemo(
    () => new Map(groups.map((group) => [group.id, group.name])),
    [groups],
  );
  const eventsByDate = useMemo(() => {
    const map = new Map<string, Event[]>();
    for (const event of events) map.set(event.date, [...(map.get(event.date) ?? []), event]);
    for (const items of map.values()) items.sort((a, b) => a.start_time.localeCompare(b.start_time));
    return map;
  }, [events]);
  const eventChangePercent = summary?.total_events_change_percent ?? 0;
  const eventChangePrefix = eventChangePercent > 0 ? "+" : "";

  async function handleCancelEvent(event: Event) {
    const updatedEvent = await updateEvent(event.id, { status: 'CANCELLED' });
    setNextEventRefresh((current) => current + 1);
    setEvents((current) => current.flatMap((item) => item.id !== updatedEvent.id ? [item]
      : status === "all" || status === updatedEvent.status ? [updatedEvent] : []));
  }

  return (
    <AdminLayout title="Calendário de Eventos">
      <Stack spacing={3}>
        <Stack sx={{ display: { xs: 'grid', lg: 'flex' }, flexDirection: 'row', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: { xs: 1.5, sm: 3 } }}>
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
          <Card sx={{ flex: 1, minWidth: 0, gridColumn: '1 / -1', p: { xs: 2, sm: 3 }, overflowWrap: 'anywhere', bgcolor: "#1f6d83", color: "#d5f1fa" }}>
            <Typography textTransform="uppercase" fontWeight={800}>
              Próximo grande evento
            </Typography>
            <Typography variant="h5" fontWeight={900} mt={2}>
              {nextEvent?.name ?? "Nenhum evento"}
            </Typography>
            <Typography>
              {nextEvent
                ? formatTimeRange(nextEvent.start_time, nextEvent.end_time)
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

        <Card variant="outlined" sx={{ p: { xs: 2, md: 3 } }}>
          <Stack spacing={2.5}>
            <Stack direction={{ xs: "column", md: "row" }} spacing={2} justifyContent="space-between" alignItems={{ md: "center" }}>
              <Stack direction="row" spacing={{ xs: 0, sm: 1 }} alignItems="center" justifyContent="space-between">
                <CalendarMonthIcon color="primary" sx={{ display: { xs: "none", sm: "block" } }} />
                <IconButton aria-label={view === "week" ? "Semana anterior" : "Mês anterior"}
                  onClick={() => setSelectedDate(view === "week" ? addDays(selectedDate, -7) : addMonths(selectedDate, -1))}>
                  <ChevronLeftIcon />
                </IconButton>
                <Typography aria-live="polite" fontWeight={800} sx={{ textTransform: "capitalize", textAlign: "center", minWidth: { xs: 0, sm: 180 }, fontSize: { xs: 14, sm: 16 } }}>{heading}</Typography>
                <IconButton aria-label={view === "week" ? "Próxima semana" : "Próximo mês"} disabled={!canAdvance}
                  onClick={() => { if (canAdvance) setSelectedDate(nextDate > limit ? limit : nextDate); }}>
                  <ChevronRightIcon />
                </IconButton>
              </Stack>
              <Stack direction={{ xs: "column", sm: "row" }} spacing={2} alignItems={{ xs: 'stretch', sm: 'center' }} flexWrap="wrap" useFlexGap>
                <TextField select size="small" label="Categoria/Grupo" value={groupId} onChange={(event) => setGroupId(event.target.value)} sx={{ minWidth: { xs: 0, sm: 200 } }}>
                  <MenuItem value="all">Todos os grupos</MenuItem>
                  {groups.map((group) => <MenuItem key={group.id} value={group.id}>{group.name}</MenuItem>)}
                </TextField>
                <ButtonGroup variant="outlined" aria-label="Visualização do calendário" sx={{
                  '& .MuiButton-root': { flex: { xs: 1, sm: 'initial' } },
                  '& .MuiButtonGroup-grouped:not(:first-of-type)': { borderTopLeftRadius: 0, borderBottomLeftRadius: 0 },
                  '& .MuiButtonGroup-grouped:not(:last-of-type)': { borderTopRightRadius: 0, borderBottomRightRadius: 0 },
                  '& [aria-pressed="true"]': { bgcolor: 'primary.main', color: 'white', '&:hover': { bgcolor: 'primary.dark' } },
                }}>
                  <Button aria-pressed={view === "week"} onClick={() => { if (view !== "week") setSelectedDate(today); setView("week"); }}>Semanal</Button>
                  <Button aria-pressed={view === "month"} onClick={() => setView("month")}>Mensal</Button>
                </ButtonGroup>
              </Stack>
            </Stack>
            <Stack direction="row" spacing={1} useFlexGap flexWrap="wrap" role="group" aria-label="Filtrar por status">
              <Chip label="Todos" clickable aria-pressed={status === "all"} onClick={() => setStatus("all")}
                variant={status === "all" ? "filled" : "outlined"} color={status === "all" ? "primary" : "default"} />
              {Object.entries(statusStyles).map(([key, style]) => (
                <Chip key={key} label={style.label} clickable aria-pressed={status === key}
                  onClick={() => setStatus((current) => current === key ? "all" : key)}
                  sx={{ bgcolor: style.background, color: style.color, fontWeight: 700,
                    border: "2px solid", borderColor: status === key ? style.color : "transparent",
                    opacity: status === "all" || status === key ? 1 : 0.6,
                    '&:hover, &.Mui-focusVisible': { bgcolor: style.background, opacity: 1, borderColor: style.color } }} />
              ))}
            </Stack>
            {error ? <Alert severity="error">{error}</Alert> : null}
              <>
                {view === 'month' ? <Typography variant="caption" color="text.secondary" sx={{ display: { xs: 'block', sm: 'none' } }}>Deslize o calendário para ver todos os dias.</Typography> : null}
                <Box aria-busy={loading} aria-label="Dias do calendário" sx={{ overflowX: "auto", border: "1px solid", borderColor: "divider", borderRadius: 2 }}>
                  <Box sx={{ minWidth: { xs: view === 'month' ? 630 : 0, sm: 770 }, display: "grid", gridTemplateColumns: { xs: view === 'week' ? 'minmax(0, 1fr)' : 'repeat(7, minmax(0, 1fr))', sm: "repeat(7, minmax(0, 1fr))" } }}>
                    {dayNames.map((name) => (
                      <Box key={name} sx={{ display: { xs: view === 'week' ? 'none' : 'block', sm: 'block' }, py: 1.5, textAlign: "center", bgcolor: "#edf3ff", color: "primary.dark", borderBottom: "1px solid", borderColor: "divider" }}>
                        <Typography variant="body2" fontWeight={800}>{name}</Typography>
                      </Box>
                    ))}
                    {days.map((day) => {
                      const key = dateKey(day);
                      const beyondLimit = day > limit;
                      const isToday = key === dateKey(today);
                      const muted = beyondLimit || (view === "month" && day.getMonth() !== selectedDate.getMonth());
                      return (
                        <Box component="section" key={key} aria-label={day.toLocaleDateString("pt-BR", { dateStyle: "full" })}
                          sx={{ minWidth: 0, height: view === "month" ? { xs: 150, sm: 180 } : "auto", minHeight: view === "month" ? { xs: 150, sm: 180 } : { xs: 90, sm: 330 }, display: "flex", flexDirection: "column", p: { xs: 1.5, sm: 1 }, bgcolor: muted ? "#f5f7fc" : "background.paper",
                            borderRight: "1px solid", borderBottom: "1px solid", borderColor: "divider", '&:nth-of-type(7n)': { borderRight: 0 } }}>
                          <Typography component="time" dateTime={key} aria-current={isToday ? "date" : undefined}
                            sx={{ display: "flex", alignItems: "center", justifyContent: "center", alignSelf: 'flex-start', px: view === 'week' ? { xs: 1, sm: 0 } : 0, width: view === 'week' ? { xs: 'auto', sm: 30 } : 30, height: 30, flexShrink: 0, mb: 1, borderRadius: view === 'week' ? { xs: 1, sm: '50%' } : "50%",
                              fontSize: 13, fontWeight: 800, bgcolor: isToday ? "primary.main" : "transparent", color: isToday ? "white" : muted ? "text.secondary" : "text.primary" }}>
                            {view === 'week' ? <Box component="span" sx={{ display: { xs: 'inline', sm: 'none' }, mr: 1 }}>{day.toLocaleDateString('pt-BR', { weekday: 'long' })} ·</Box> : null}{day.getDate()}
                          </Typography>
                          {beyondLimit ? <Typography variant="caption" color="text.secondary">Fora do período</Typography> : loading ? (
                            <Skeleton variant="rounded" height={44} aria-label="Carregando eventos" />
                          ) : error ? null : (
                            <Stack spacing={0.75} sx={{ minHeight: 0, overflowY: view === "month" ? "auto" : "visible", flex: 1 }}>
                              {view === 'week' && !eventsByDate.get(key)?.length ? <Typography variant="caption" color="text.secondary" sx={{ display: { xs: 'block', sm: 'none' } }}>Sem eventos</Typography> : null}
                              {(eventsByDate.get(key) ?? []).map((event) => {
                                const style = statusStyles[event.status] ?? statusStyles.SCHEDULED;
                                const groupNames = event.group_ids.map((id) => groupById.get(id)).filter(Boolean).join(", ");
                                return (
                                  <CalendarEventCard key={event.id} event={event} style={style} groupNames={groupNames}
                                    menuOpen={Boolean(menuAnchor) && menuEvent?.id === event.id}
                                    onDetails={() => navigate(`/admin/events/${event.id}`)}
                                    onMore={(anchor) => { setMenuAnchor(anchor); setMenuEvent(event); }} />
                                );
                              })}
                            </Stack>
                          )}
                        </Box>
                      );
                    })}
                  </Box>
                </Box>
                {!loading && !error && events.length === 0 ? <Typography color="text.secondary">Nenhum evento encontrado para os filtros selecionados.</Typography> : null}
              </>
            <Typography variant="caption" color="text.secondary">
              Segunda a domingo · Navegação disponível até {limit.toLocaleDateString("pt-BR")}
            </Typography>
          </Stack>
        </Card>

        <Menu
          sx={{ zIndex: (theme) => theme.zIndex.tooltip + 1 }}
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
            onClick={() => {
              if (menuEvent) {
                setEventToCancel(menuEvent);
              }
              setMenuAnchor(null);
              setMenuEvent(null);
            }}
          >
            Cancelar evento
          </MenuItem>
        </Menu>
        {eventToCancel ? (
          <ConfirmationDialog
            title="Cancelar evento"
            description={`Deseja cancelar o evento "${eventToCancel.name}"? Ele será marcado como cancelado.`}
            confirmLabel="Cancelar evento"
            errorMessage="Não foi possível cancelar o evento. Tente novamente."
            onConfirm={() => handleCancelEvent(eventToCancel)}
            onClose={() => setEventToCancel(null)}
          />
        ) : null}
      </Stack>
    </AdminLayout>
  );
}

function CalendarEventCard({ event, style, groupNames, menuOpen, onDetails, onMore }: {
  event: Event;
  style: { label: string; background: string; color: string };
  groupNames: string;
  menuOpen: boolean;
  onDetails: () => void;
  onMore: (anchor: HTMLElement) => void;
}) {
  const [open, setOpen] = useState(false);
  return (
    <ClickAwayListener onClickAway={() => { if (!menuOpen) setOpen(false); }}>
    <Box sx={{ flexShrink: 0 }}>
    <Tooltip describeChild open={open || menuOpen} onClose={() => setOpen(false)}
      placement="top" arrow disableHoverListener disableFocusListener disableTouchListener
      slotProps={{ tooltip: { sx: { bgcolor: "background.paper", color: "text.primary", p: 2, maxWidth: 300, boxShadow: 6, border: "1px solid", borderColor: "divider" } }, arrow: { sx: { color: "background.paper" } } }}
      title={
        <Stack spacing={1} onMouseDown={(event) => event.preventDefault()}>
          <Typography fontWeight={800} sx={{ overflowWrap: "anywhere" }}>{event.name}</Typography>
          <Typography variant="body2">{new Date(`${event.date}T12:00:00`).toLocaleDateString("pt-BR")} · {formatTimeRange(event.start_time, event.end_time)}</Typography>
          <Chip size="small" label={style.label} sx={{ alignSelf: "flex-start", bgcolor: style.background, color: style.color, fontWeight: 700 }} />
          {groupNames ? <Typography variant="body2">{groupNames}</Typography> : null}
          <Typography variant="body2" color="text.secondary">{event.location || "Local não informado"}</Typography>
          <Stack direction="row" alignItems="center" justifyContent="space-between">
            <Button size="small" onClick={onDetails}>Ver detalhes</Button>
            <IconButton aria-label={`Mais opções de ${event.name}`} aria-haspopup="menu" aria-expanded={menuOpen} onClick={(clickEvent) => {
              onMore(clickEvent.currentTarget);
              setOpen(false);
            }}><MoreVertIcon /></IconButton>
          </Stack>
        </Stack>
      }>
      <ButtonBase onClick={() => setOpen((current) => !current)}
        aria-label={`${event.name}, ${formatTimeRange(event.start_time, event.end_time)}, ${style.label}`}
        sx={{ width: "100%", minHeight: { xs: 44, sm: 0 }, flexShrink: 0, display: "block", textAlign: "left", p: 0.75, bgcolor: style.background, color: style.color,
          borderLeft: "3px solid", borderColor: style.color, borderRadius: 1,
          '&:hover': { filter: "brightness(0.97)" }, '&.Mui-focusVisible': { outline: "2px solid", outlineOffset: -2 } }}>
        <Typography variant="body2" fontWeight={800} noWrap>{event.name}</Typography>
        <Typography variant="caption" display="block" noWrap>{formatTimeRange(event.start_time, event.end_time)}</Typography>
      </ButtonBase>
    </Tooltip>
    </Box>
    </ClickAwayListener>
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
    <Card variant="outlined" sx={{ flex: 1, minWidth: 0, p: { xs: 2, sm: 3 }, borderColor: "#c7cfd6" }}>
      <Typography
        textTransform="uppercase"
        color="text.secondary"
        fontWeight={800}
        sx={{ fontSize: { xs: 13, sm: 16 } }}
      >
        {title}
      </Typography>
      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={{ xs: 0.5, sm: 1.5 }} alignItems="baseline" mt={2}>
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

