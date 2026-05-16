import { useState } from 'react';
import { Alert, Box, CircularProgress, Grid, Typography } from '@mui/material';
import FlightSearchForm from '../components/FlightSearchForm';
import FlightCard from '../components/FlightCard';
import { searchFlights } from '../api';

export default function HomePage() {
  const [flights, setFlights] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [searched, setSearched] = useState(false);

  const handleSearch = async (params) => {
    setLoading(true);
    setError('');
    setSearched(true);

    try {
      const data = await searchFlights(params);
      setFlights(data);
    } catch (err) {
      setError(err.message);
      setFlights([]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box>
      <Typography variant="h4" gutterBottom fontWeight={700} color="primary.main">
        Hayalinizdeki uçuşu bulun
      </Typography>
      <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
        Türkiye&apos;nin 81 ilinden kalkış ve varış noktalarını seçerek uçuş arayın.
      </Typography>

      <FlightSearchForm onSearch={handleSearch} loading={loading} />

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      {loading && (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
          <CircularProgress />
        </Box>
      )}

      {!loading && searched && flights.length === 0 && (
        <Alert severity="info">Seçtiğiniz kriterlere uygun uçuş bulunamadı.</Alert>
      )}

      {!loading && flights.length > 0 && (
        <Grid container spacing={3}>
          {flights.map((flight) => (
            <Grid item xs={12} md={6} key={flight.flight_id}>
              <FlightCard flight={flight} />
            </Grid>
          ))}
        </Grid>
      )}
    </Box>
  );
}
