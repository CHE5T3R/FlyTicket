import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  CircularProgress,
  Divider,
  Grid,
  TextField,
  Typography,
} from '@mui/material';
import FlightIcon from '@mui/icons-material/Flight';
import { getFlight, purchaseTicket } from '../api';
import { formatDateTime, formatPrice } from '../utils/format';

export default function FlightDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [flight, setFlight] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    passenger_name: '',
    passenger_surname: '',
    passenger_email: '',
  });

  useEffect(() => {
    setLoading(true);
    getFlight(id)
      .then(setFlight)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id]);

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');

    try {
      const ticket = await purchaseTicket({
        passenger_name: form.passenger_name.trim(),
        passenger_surname: form.passenger_surname.trim(),
        passenger_email: form.passenger_email.trim(),
        flight_id: flight.flight_id,
      });
      navigate('/booking/success', { state: { ticket } });
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (!flight) {
    return <Alert severity="error">{error || 'Uçuş bulunamadı.'}</Alert>;
  }

  const soldOut = flight.seats_available <= 0;

  return (
    <Grid container spacing={3}>
      <Grid item xs={12} md={7}>
        <Card>
          <CardContent>
            <Typography variant="overline" color="text.secondary">
              Uçuş #{flight.flight_id}
            </Typography>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 3, my: 3 }}>
              <Box>
                <Typography variant="h4" fontWeight={700}>
                  {flight.from_city_name}
                </Typography>
                <Typography color="text.secondary">{formatDateTime(flight.departure_time)}</Typography>
              </Box>
              <FlightIcon color="primary" sx={{ fontSize: 40, transform: 'rotate(90deg)' }} />
              <Box>
                <Typography variant="h4" fontWeight={700}>
                  {flight.to_city_name}
                </Typography>
                <Typography color="text.secondary">{formatDateTime(flight.arrival_time)}</Typography>
              </Box>
            </Box>
            <Divider sx={{ my: 2 }} />
            <Typography variant="h5" color="primary.main" fontWeight={700}>
              {formatPrice(flight.price)}
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
              Kalan koltuk: {flight.seats_available} / {flight.seats_total}
            </Typography>
          </CardContent>
        </Card>
      </Grid>

      <Grid item xs={12} md={5}>
        <Card>
          <CardContent>
            <Typography variant="h6" fontWeight={700} gutterBottom>
              Yolcu Bilgileri
            </Typography>

            {soldOut ? (
              <Alert severity="warning">Bu uçuşta boş koltuk kalmamıştır.</Alert>
            ) : (
              <Box component="form" onSubmit={handleSubmit}>
                {error && (
                  <Alert severity="error" sx={{ mb: 2 }}>
                    {error}
                  </Alert>
                )}
                <TextField
                  fullWidth
                  required
                  margin="normal"
                  label="Ad"
                  name="passenger_name"
                  value={form.passenger_name}
                  onChange={handleChange}
                />
                <TextField
                  fullWidth
                  required
                  margin="normal"
                  label="Soyad"
                  name="passenger_surname"
                  value={form.passenger_surname}
                  onChange={handleChange}
                />
                <TextField
                  fullWidth
                  required
                  margin="normal"
                  type="email"
                  label="E-posta"
                  name="passenger_email"
                  value={form.passenger_email}
                  onChange={handleChange}
                />
                <Button
                  fullWidth
                  type="submit"
                  variant="contained"
                  size="large"
                  sx={{ mt: 2 }}
                  disabled={submitting}
                >
                  {submitting ? 'İşleniyor...' : 'Bileti Satın Al'}
                </Button>
              </Box>
            )}
          </CardContent>
        </Card>
      </Grid>
    </Grid>
  );
}
