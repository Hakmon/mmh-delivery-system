import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Box,
  Paper,
  Typography,
  Button,
  Grid,
  Avatar,
  Chip,
  Divider,
  CircularProgress,
  Rating,
  Card,
  CardContent,
} from '@mui/material';
import {
  ArrowBack as BackIcon,
  Edit as EditIcon,
  Block as BlockIcon,
  CheckCircle,
} from '@mui/icons-material';
import courierService from '../../services/courierService';

function CourierDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [courier, setCourier] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCourier();
  }, [id]);

  const fetchCourier = async () => {
    try {
      const response = await courierService.getById(id);
      setCourier(response.data);
    } catch (error) {
      console.error('Error fetching courier:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 5 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (!courier) {
    return (
      <Typography>שליח לא נמצא</Typography>
    );
  }

  return (
    <Box>
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
        <Button
          startIcon={<BackIcon />}
          onClick={() => navigate('/couriers')}
          sx={{ mr: 2 }}
        >
          חזור
        </Button>
        <Typography variant="h4" fontWeight={700}>
          {courier.full_name}
        </Typography>
      </Box>

      <Grid container spacing={3}>
        <Grid item xs={12} md={4}>
          <Paper sx={{ p: 3, textAlign: 'center' }}>
            <Avatar
              src={courier.avatar_url}
              sx={{
                width: 120,
                height: 120,
                mx: 'auto',
                mb: 2,
                bgcolor: 'primary.main',
                fontSize: '3rem',
              }}
            >
              {courier.full_name?.charAt(0)}
            </Avatar>

            <Typography variant="h5" fontWeight={600} gutterBottom>
              {courier.full_name}
            </Typography>

            <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 1, mb: 2 }}>
              <Rating value={courier.rating} readOnly precision={0.1} />
              <Typography variant="body2" color="text.secondary">
                ({courier.rating?.toFixed(1)})
              </Typography>
            </Box>

            <Chip
              label={courier.status}
              color={courier.status === 'available' ? 'success' : 'default'}
              sx={{ mb: 2 }}
            />

            <Divider sx={{ my: 2 }} />

            <Button
              fullWidth
              variant="outlined"
              startIcon={<EditIcon />}
              sx={{ mb: 1 }}
            >
              ערוך פרטים
            </Button>

            {!courier.is_blacklisted ? (
              <Button
                fullWidth
                variant="outlined"
                color="error"
                startIcon={<BlockIcon />}
              >
                חסום שליח
              </Button>
            ) : (
              <Button
                fullWidth
                variant="outlined"
                color="success"
                startIcon={<CheckCircle />}
              >
                הסר חסימה
              </Button>
            )}
          </Paper>
        </Grid>

        <Grid item xs={12} md={8}>
          <Paper sx={{ p: 3, mb: 3 }}>
            <Typography variant="h6" fontWeight={600} gutterBottom>
              פרטים אישיים
            </Typography>
            <Divider sx={{ mb: 2 }} />

            <Grid container spacing={2}>
              <Grid item xs={6}>
                <Typography variant="body2" color="text.secondary">
                  טלפון
                </Typography>
                <Typography variant="body1" fontWeight={600}>
                  {courier.phone}
                </Typography>
              </Grid>

              <Grid item xs={6}>
                <Typography variant="body2" color="text.secondary">
                  WhatsApp
                </Typography>
                <Typography variant="body1" fontWeight={600}>
                  {courier.whatsapp_phone || courier.phone}
                </Typography>
              </Grid>

              <Grid item xs={6}>
                <Typography variant="body2" color="text.secondary">
                  אימייל
                </Typography>
                <Typography variant="body1" fontWeight={600}>
                  {courier.email || '-'}
                </Typography>
              </Grid>

              <Grid item xs={6}>
                <Typography variant="body2" color="text.secondary">
                  סוג רכב
                </Typography>
                <Typography variant="body1" fontWeight={600}>
                  {courier.vehicle_type}
                </Typography>
              </Grid>

              <Grid item xs={6}>
                <Typography variant="body2" color="text.secondary">
                  מספר רכב
                </Typography>
                <Typography variant="body1" fontWeight={600}>
                  {courier.license_plate}
                </Typography>
              </Grid>

              <Grid item xs={6}>
                <Typography variant="body2" color="text.secondary">
                  תאריך הצטרפות
                </Typography>
                <Typography variant="body1" fontWeight={600}>
                  {new Date(courier.join_date).toLocaleDateString('he-IL')}
                </Typography>
              </Grid>
            </Grid>
          </Paper>

          <Grid container spacing={3}>
            <Grid item xs={12} sm={4}>
              <Card>
                <CardContent>
                  <Typography variant="body2" color="text.secondary" gutterBottom>
                    משלוחים היום
                  </Typography>
                  <Typography variant="h4" fontWeight={700}>
                    {courier.stats?.today?.total_deliveries || 0}
                  </Typography>
                  <Typography variant="body2" color="success.main">
                    הרווחה: ₪{courier.stats?.today?.total_earned || 0}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>

            <Grid item xs={12} sm={4}>
              <Card>
                <CardContent>
                  <Typography variant="body2" color="text.secondary" gutterBottom>
                    משלוחים השבוע
                  </Typography>
                  <Typography variant="h4" fontWeight={700}>
                    {courier.stats?.week?.total_deliveries || 0}
                  </Typography>
                  <Typography variant="body2" color="success.main">
                    הרווחה: ₪{courier.stats?.week?.total_earned || 0}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>

            <Grid item xs={12} sm={4}>
              <Card>
                <CardContent>
                  <Typography variant="body2" color="text.secondary" gutterBottom>
                    משלוחים החודש
                  </Typography>
                  <Typography variant="h4" fontWeight={700}>
                    {courier.stats?.month?.total_deliveries || 0}
                  </Typography>
                  <Typography variant="body2" color="success.main">
                    הרווחה: ₪{courier.stats?.month?.total_earned || 0}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          </Grid>

          <Paper sx={{ p: 3, mt: 3 }}>
            <Typography variant="h6" fontWeight={600} gutterBottom>
              סטטיסטיקות כלליות
            </Typography>
            <Divider sx={{ mb: 2 }} />

            <Grid container spacing={2}>
              <Grid item xs={4}>
                <Typography variant="body2" color="text.secondary">
                  סה"כ משלוחים
                </Typography>
                <Typography variant="h5" fontWeight={700}>
                  {courier.total_deliveries}
                </Typography>
              </Grid>

              <Grid item xs={4}>
                <Typography variant="body2" color="text.secondary">
                  הושלמו
                </Typography>
                <Typography variant="h5" fontWeight={700} color="success.main">
                  {courier.completed_deliveries}
                </Typography>
              </Grid>

              <Grid item xs={4}>
                <Typography variant="body2" color="text.secondary">
                  בוטלו
                </Typography>
                <Typography variant="h5" fontWeight={700} color="error.main">
                  {courier.cancelled_deliveries}
                </Typography>
              </Grid>
            </Grid>
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
}

export default CourierDetails;
