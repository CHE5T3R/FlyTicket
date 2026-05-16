import { Link as RouterLink, useLocation, Navigate } from 'react-router-dom';
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Divider,
  Typography,
} from '@mui/material';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import { formatDateTime, formatPrice } from '../utils/format';

export default function SuccessPage() {
  const { state } = useLocation();
  const ticket = state?.ticket;

  if (!ticket) {
    return <Navigate to="/" replace />;
  }

  return (
    <Box sx={{ maxWidth: 560, mx: 'auto', textAlign: 'center' }}>
      <CheckCircleOutlineIcon sx={{ fontSize: 72, color: 'success.main', mb: 2 }} />
      <Typography variant="h4" fontWeight={700} gutterBottom>
        Biletiniz hazır!
      </Typography>
      <Typography color="text.secondary" sx={{ mb: 3 }}>
        Rezervasyonunuz başarıyla tamamlandı. Detaylar aşağıdadır.
      </Typography>

      <Card sx={{ textAlign: 'left' }}>
        <CardContent>
          <Typography variant="overline" color="text.secondary">
            Bilet No: {ticket.ticket_id}
          </Typography>
          <Typography variant="h6" fontWeight={700} sx={{ mt: 1 }}>
            {ticket.passenger_name} {ticket.passenger_surname}
          </Typography>
          <Typography variant="body2" color="text.secondary" gutterBottom>
            {ticket.passenger_email}
          </Typography>

          <Divider sx={{ my: 2 }} />

          <Typography variant="body1" fontWeight={600}>
            {ticket.from_city_name} → {ticket.to_city_name}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Kalkış: {formatDateTime(ticket.departure_time)}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Varış: {formatDateTime(ticket.arrival_time)}
          </Typography>
          <Typography variant="body2" sx={{ mt: 1 }}>
            Koltuk: <strong>{ticket.seat_number}</strong>
          </Typography>
          <Typography variant="h6" color="primary.main" sx={{ mt: 2 }}>
            {formatPrice(ticket.price)}
          </Typography>
        </CardContent>
      </Card>

      <Alert severity="success" sx={{ mt: 3 }}>
        Onay bilgileri e-posta adresinize gönderilebilir (demo).
      </Alert>

      <Button component={RouterLink} to="/" variant="contained" size="large" sx={{ mt: 3 }}>
        Yeni Arama Yap
      </Button>
    </Box>
  );
}
