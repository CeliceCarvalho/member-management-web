import WarningAmberRoundedIcon from '@mui/icons-material/WarningAmberRounded';
import { Alert, Avatar, Button, CircularProgress, Dialog, DialogActions, DialogContent, DialogContentText, DialogTitle, Stack } from '@mui/material';
import { useId, useRef, useState } from 'react';

type ConfirmationDialogProps = {
  title: string;
  description: string;
  confirmLabel: string;
  errorMessage: string;
  onConfirm: () => Promise<void>;
  onClose: () => void;
};

export function ConfirmationDialog({ title, description, confirmLabel, errorMessage, onConfirm, onClose }: ConfirmationDialogProps) {
  const id = useId();
  const pending = useRef(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleConfirm() {
    if (pending.current) return;
    pending.current = true;
    setLoading(true);
    setError(null);
    try {
      await onConfirm();
      onClose();
    } catch {
      setError(errorMessage);
    } finally {
      pending.current = false;
      setLoading(false);
    }
  }

  return (
    <Dialog open fullWidth maxWidth="xs" aria-labelledby={`${id}-title`} aria-describedby={`${id}-description`}
      onClose={() => { if (!pending.current) onClose(); }} disableEscapeKeyDown={loading}
      slotProps={{ paper: { sx: { m: { xs: 2, sm: 4 }, width: { xs: 'calc(100% - 32px)', sm: 'calc(100% - 64px)' }, borderRadius: 2, border: '1px solid', borderColor: 'divider' } } }}>
      <DialogTitle id={`${id}-title`} sx={{ pt: 3, fontWeight: 800, color: 'primary.dark' }}>
        <Stack component="span" direction="row" spacing={1.5} alignItems="center">
          <Avatar component="span" sx={{ bgcolor: '#fff3cd', color: '#785500' }}><WarningAmberRoundedIcon /></Avatar>
          <span>{title}</span>
        </Stack>
      </DialogTitle>
      <DialogContent aria-busy={loading}>
        <DialogContentText id={`${id}-description`} sx={{ overflowWrap: 'anywhere' }}>{description}</DialogContentText>
        {error ? <Alert severity="error" sx={{ mt: 2 }}>{error}</Alert> : null}
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 3, flexWrap: 'wrap', gap: 1 }}>
        <Button autoFocus variant="outlined" disabled={loading} onClick={onClose}>Voltar</Button>
        <Button variant="contained" color="error" disabled={loading} onClick={() => void handleConfirm()}
          startIcon={loading ? <CircularProgress size={16} color="inherit" /> : undefined}>
          {loading ? 'Aguarde...' : confirmLabel}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
