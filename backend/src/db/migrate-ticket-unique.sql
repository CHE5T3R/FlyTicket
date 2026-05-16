-- Mevcut veritabanında uk_ticket_flight_seat varsa kaldırın (NULL koltuk çakışması için)
ALTER TABLE ticket DROP INDEX uk_ticket_flight_seat;
