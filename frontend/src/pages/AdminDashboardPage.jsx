import { useCallback, useEffect, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  IconButton,
  Paper,
  Snackbar,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Tooltip,
  Typography,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import {
  createFlight,
  deleteFlight,
  getCities,
  searchFlights,
  updateFlight,
} from '../api';
import { useAuth } from '../context/AuthContext';
import FlightFormDialog from '../components/FlightFormDialog';
import { formatDateTime, formatPrice } from '../utils/format';

export default function AdminDashboardPage() {
  const { token } = useAuth();
  const [flights, setFlights] = useState([]);
  const [cities, setCities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingFlight, setEditingFlight] = useState(null);
  const [saving, setSaving] = useState(false);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });

  const loadFlights = useCallback(async () => {
    setLoading(true);
    try {
      const data = await searchFlights({});
      setFlights(data);
    } catch (err) {
      setSnackbar({ open: true, message: err.message, severity: 'error' });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadFlights();
    getCities().then(setCities).catch(() => setCities([]));
  }, [loadFlights]);

  const handleOpenCreate = () => {
    setEditingFlight(null);
    setDialogOpen(true);
  };

  const handleOpenEdit = (flight) => {
    setEditingFlight(flight);
    setDialogOpen(true);
  };

  const handleSave = async (payload) => {
    setSaving(true);
    try {
      if (editingFlight) {
        await updateFlight(editingFlight.flight_id, payload, token);
        setSnackbar({ open: true, message: 'Uçuş güncellendi.', severity: 'success' });
      } else {
        await createFlight(payload, token);
        setSnackbar({ open: true, message: 'Uçuş eklendi.', severity: 'success' });
      }
      setDialogOpen(false);
      loadFlights();
    } catch (err) {
      setSnackbar({ open: true, message: err.message, severity: 'error' });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (flight) => {
    if (!window.confirm(`Uçuş #${flight.flight_id} silinsin mi?`)) return;

    try {
      await deleteFlight(flight.flight_id, token);
      setSnackbar({ open: true, message: 'Uçuş silindi.', severity: 'success' });
      loadFlights();
    } catch (err) {
      setSnackbar({ open: true, message: err.message, severity: 'error' });
    }
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4" fontWeight={700}>
          Uçuş Yönetimi
        </Typography>
        <Button variant="contained" startIcon={<AddIcon />} onClick={handleOpenCreate}>
          Yeni Uçuş
        </Button>
      </Box>

      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
          <CircularProgress />
        </Box>
      ) : (
        <TableContainer component={Paper}>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>ID</TableCell>
                <TableCell>Kalkış</TableCell>
                <TableCell>Varış</TableCell>
                <TableCell>Kalkış saati</TableCell>
                <TableCell>Varış saati</TableCell>
                <TableCell align="right">Fiyat</TableCell>
                <TableCell align="center">Koltuk</TableCell>
                <TableCell align="center">İşlem</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {flights.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} align="center">
                    Henüz uçuş yok. Yeni uçuş ekleyin.
                  </TableCell>
                </TableRow>
              ) : (
                flights.map((flight) => (
                  <TableRow key={flight.flight_id} hover>
                    <TableCell>{flight.flight_id}</TableCell>
                    <TableCell>{flight.from_city_name}</TableCell>
                    <TableCell>{flight.to_city_name}</TableCell>
                    <TableCell>{formatDateTime(flight.departure_time)}</TableCell>
                    <TableCell>{formatDateTime(flight.arrival_time)}</TableCell>
                    <TableCell align="right">{formatPrice(flight.price)}</TableCell>
                    <TableCell align="center">
                      {flight.seats_available}/{flight.seats_total}
                    </TableCell>
                    <TableCell align="center">
                      <Tooltip title="Düzenle">
                        <IconButton size="small" onClick={() => handleOpenEdit(flight)}>
                          <EditIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Sil">
                        <IconButton size="small" color="error" onClick={() => handleDelete(flight)}>
                          <DeleteIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      <FlightFormDialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        onSave={handleSave}
        cities={cities}
        flight={editingFlight}
        saving={saving}
      />

      <Snackbar
        open={snackbar.open}
        autoHideDuration={5000}
        onClose={() => setSnackbar((s) => ({ ...s, open: false }))}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert severity={snackbar.severity} onClose={() => setSnackbar((s) => ({ ...s, open: false }))}>
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
}
