import { Card, CardContent, CardActions, Button, Typography, Box, Chip, Stack } from '@mui/material';
import FlightIcon from '@mui/icons-material/Flight';
import { Link as RouterLink } from 'react-router-dom';
import { formatDateTime, formatPrice } from '../utils/format';

export default function FlightCard({ flight }) {
  const soldOut = flight.seats_available <= 0;

  return (
    <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <CardContent sx={{ flex: 1 }}>
        <Stack direction="row" justifyContent="space-between" alignItems="center" mb={2}>
          <Typography variant="overline" color="text.secondary">
            Uçuş #{flight.flight_id}
          </Typography>
          <Chip
            size="small"
            label={soldOut ? 'Dolu' : `${flight.seats_available} koltuk`}
            color={soldOut ? 'error' : 'success'}
          />
        </Stack>

        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
          <Box sx={{ flex: 1 }}>
            <Typography variant="h6" fontWeight={700}>
              {flight.from_city_name}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {formatDateTime(flight.departure_time)}
            </Typography>
          </Box>
          <FlightIcon color="primary" sx={{ transform: 'rotate(90deg)' }} />
          <Box sx={{ flex: 1, textAlign: 'right' }}>
            <Typography variant="h6" fontWeight={700}>
              {flight.to_city_name}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {formatDateTime(flight.arrival_time)}
            </Typography>
          </Box>
        </Box>

        <Typography variant="h5" color="primary.main" fontWeight={700}>
          {formatPrice(flight.price)}
        </Typography>
      </CardContent>

      <CardActions sx={{ px: 2, pb: 2 }}>
        <Button
          fullWidth
          variant="contained"
          component={RouterLink}
          to={`/flights/${flight.flight_id}`}
          disabled={soldOut}
        >
          {soldOut ? 'Tükendi' : 'Seç ve Devam Et'}
        </Button>
      </CardActions>
    </Card>
  );
}
