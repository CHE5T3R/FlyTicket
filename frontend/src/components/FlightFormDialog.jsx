import { useEffect, useState } from 'react';
import {
  Autocomplete,
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Grid,
  TextField,
} from '@mui/material';
import { fromDatetimeLocal, toDatetimeLocal } from '../utils/format';

const emptyForm = {
  from_city: null,
  to_city: null,
  departure_time: '',
  arrival_time: '',
  price: '',
  seats_total: '',
  seats_available: '',
};

export default function FlightFormDialog({ open, onClose, onSave, cities, flight, saving }) {
  const [form, setForm] = useState(emptyForm);
  const isEdit = Boolean(flight);

  useEffect(() => {
    if (!open) return;

    if (flight) {
      setForm({
        from_city: cities.find((c) => c.city_id === flight.from_city) || null,
        to_city: cities.find((c) => c.city_id === flight.to_city) || null,
        departure_time: toDatetimeLocal(flight.departure_time),
        arrival_time: toDatetimeLocal(flight.arrival_time),
        price: String(flight.price),
        seats_total: String(flight.seats_total),
        seats_available: String(flight.seats_available),
      });
    } else {
      setForm(emptyForm);
    }
  }, [open, flight, cities]);

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave({
      from_city: form.from_city.city_id,
      to_city: form.to_city.city_id,
      departure_time: fromDatetimeLocal(form.departure_time),
      arrival_time: fromDatetimeLocal(form.arrival_time),
      price: Number(form.price),
      seats_total: Number(form.seats_total),
      seats_available: Number(form.seats_available || form.seats_total),
    });
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>{isEdit ? 'Uçuşu Düzenle' : 'Yeni Uçuş Ekle'}</DialogTitle>
      <Box component="form" onSubmit={handleSubmit}>
        <DialogContent>
          <Grid container spacing={2}>
            <Grid item xs={12} sm={6}>
              <Autocomplete
                options={cities}
                getOptionLabel={(o) => o.city_name}
                value={form.from_city}
                onChange={(_, v) => setForm((f) => ({ ...f, from_city: v }))}
                renderInput={(params) => <TextField {...params} label="Kalkış" required />}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <Autocomplete
                options={cities}
                getOptionLabel={(o) => o.city_name}
                value={form.to_city}
                onChange={(_, v) => setForm((f) => ({ ...f, to_city: v }))}
                renderInput={(params) => <TextField {...params} label="Varış" required />}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                required
                type="datetime-local"
                label="Kalkış zamanı"
                InputLabelProps={{ shrink: true }}
                value={form.departure_time}
                onChange={(e) => setForm((f) => ({ ...f, departure_time: e.target.value }))}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                required
                type="datetime-local"
                label="Varış zamanı"
                InputLabelProps={{ shrink: true }}
                value={form.arrival_time}
                onChange={(e) => setForm((f) => ({ ...f, arrival_time: e.target.value }))}
              />
            </Grid>
            <Grid item xs={12} sm={4}>
              <TextField
                fullWidth
                required
                type="number"
                label="Fiyat (₺)"
                inputProps={{ min: 0, step: 0.01 }}
                value={form.price}
                onChange={(e) => setForm((f) => ({ ...f, price: e.target.value }))}
              />
            </Grid>
            <Grid item xs={12} sm={4}>
              <TextField
                fullWidth
                required
                type="number"
                label="Toplam koltuk"
                inputProps={{ min: 1 }}
                value={form.seats_total}
                onChange={(e) => setForm((f) => ({ ...f, seats_total: e.target.value }))}
              />
            </Grid>
            <Grid item xs={12} sm={4}>
              <TextField
                fullWidth
                type="number"
                label="Boş koltuk"
                inputProps={{ min: 0 }}
                value={form.seats_available}
                onChange={(e) => setForm((f) => ({ ...f, seats_available: e.target.value }))}
                helperText={isEdit ? 'Satılmış bilet varsa dikkatli olun' : 'Boş bırakılırsa toplam koltuk kullanılır'}
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={onClose}>İptal</Button>
          <Button type="submit" variant="contained" disabled={saving || !form.from_city || !form.to_city}>
            {saving ? 'Kaydediliyor...' : 'Kaydet'}
          </Button>
        </DialogActions>
      </Box>
    </Dialog>
  );
}