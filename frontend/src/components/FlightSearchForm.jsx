import { useEffect, useState } from 'react';
import {
  Autocomplete,
  Box,
  Button,
  Card,
  CardContent,
  Grid,
  TextField,
  Typography,
} from '@mui/material';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import SearchIcon from '@mui/icons-material/Search';
import SwapHorizIcon from '@mui/icons-material/SwapHoriz';
import dayjs from 'dayjs';
import { getCities } from '../api';

export default function FlightSearchForm({ onSearch, loading }) {
  const [cities, setCities] = useState([]);
  const [fromCity, setFromCity] = useState(null);
  const [toCity, setToCity] = useState(null);
  const [date, setDate] = useState(dayjs().add(1, 'day'));

  useEffect(() => {
    getCities()
      .then(setCities)
      .catch(() => setCities([]));
  }, []);

  const handleSwap = () => {
    setFromCity(toCity);
    setToCity(fromCity);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSearch({
      from_city: fromCity?.city_id,
      to_city: toCity?.city_id,
      date: date ? date.format('YYYY-MM-DD') : undefined,
    });
  };

  return (
    <Card sx={{ mb: 4 }}>
      <CardContent>
        <Typography variant="h5" gutterBottom fontWeight={700}>
          Uçuş Ara
        </Typography>
        <Box component="form" onSubmit={handleSubmit}>
          <Grid container spacing={2} alignItems="center">
            <Grid item xs={12} md={4}>
              <Autocomplete
                options={cities}
                getOptionLabel={(o) => o.city_name}
                value={fromCity}
                onChange={(_, v) => setFromCity(v)}
                renderInput={(params) => <TextField {...params} label="Kalkış şehri" required />}
              />
            </Grid>
            <Grid item xs={12} md={1} sx={{ textAlign: 'center' }}>
              <Button onClick={handleSwap} aria-label="Şehirleri değiştir">
                <SwapHorizIcon />
              </Button>
            </Grid>
            <Grid item xs={12} md={4}>
              <Autocomplete
                options={cities}
                getOptionLabel={(o) => o.city_name}
                value={toCity}
                onChange={(_, v) => setToCity(v)}
                renderInput={(params) => <TextField {...params} label="Varış şehri" required />}
              />
            </Grid>
            <Grid item xs={12} md={3}>
              <DatePicker
                label="Tarih"
                value={date}
                onChange={setDate}
                minDate={dayjs()}
                slotProps={{ textField: { fullWidth: true, required: true } }}
              />
            </Grid>
            <Grid item xs={12}>
              <Button
                type="submit"
                variant="contained"
                size="large"
                startIcon={<SearchIcon />}
                disabled={loading || !fromCity || !toCity || !date}
              >
                Uçuşları Listele
              </Button>
            </Grid>
          </Grid>
        </Box>
      </CardContent>
    </Card>
  );
}
