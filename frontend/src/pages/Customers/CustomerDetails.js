import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Box,
  Paper,
  Typography,
  Button,
  Grid,
  Divider,
  CircularProgress,
  Card,
  CardContent,
  Chip,
} from '@mui/material';
import {
  ArrowBack as BackIcon,
  Edit as EditIcon,
  Star as StarIcon,
} from '@mui/icons-material';
import customerService from '../../services/customerService';

function CustomerDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [customer, setCustomer] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCustomer();
  }, [id]);

  const fetchCustomer = async () => {
    try {
      const response = await customerService.getById(id);
      setCustomer(response.data);
    } catch (error) {
      console.error('Error fetching customer:', error);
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

  if (!customer) {
    return <Typography>לקוח לא נמצא</Typography>;
  }

  return (
    <Box>
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
        <Button
          startIcon={<BackIcon />}
          onClick={() => navigate('/customers')}
          sx={{ mr: 2 }}
        >
          חזור
        </Button>
        <Typography variant="h4" fontWeight={700}>
          {customer.full_name}
        </Typography>
        {customer.is_vip && (
          <Chip
            label="VIP"
            color="warning"
            icon={<StarIcon />}
            sx={{ mr: 2 }}
          />
        )}
      </Box>

      <Grid container spacing={3}>
        <Grid item xs={12} md={8}>
          <Paper sx={{ p: 3, mb: 3 }}>
            <Typography variant="h6" fontWeight={600} gutterBottom>
              פרטים אישיים
            </Typography>
            <Divider sx={{ mb: 2 }} />

            <Grid container spacing={2}>
              <Grid item xs={6}>
                <Typography variant="body2" color="text.secondary">
                  שם מלא
                </Typography>
                <Typography variant="body1" fontWeight={600}>
                  {customer.full_name}
                </Typography>
              </Grid>

              <Grid item xs={6}>
                <Typography variant="body2" color="text.secondary">
                  חברה
                </Typography>
                <Typography variant="body1" fontWeight={600}>
                  {customer.company_name || '-'}
                </Typography>
              </Grid>

              <Grid item xs={6}>
                <Typography variant="body2" color="text.secondary">
                  טלפון
                </Typography>
                <Typography variant="body1" fontWeight={600}>
                  {customer.phone}
                </Typography>
              </Grid>

              <Grid item xs={6}>
                <Typography variant="body2" color="text.secondary">
                  אימייל
                </Typography>
                <Typography variant="body1" fontWeight={600}>
                  {customer.email || '-'}
                </Typography>
              </Grid>

              <Grid item xs={12}>
                <Typography variant="body2" color="text.secondary">
                  כתובת
                </Typography>
                <Typography variant="body1" fontWeight={600}>
                  {customer.address || '-'}
                </Typography>
              </Grid>

              <Grid item xs={6}>
                <Typography variant="body2" color="text.secondary">
                  עיר
                </Typography>
                <Typography variant="body1" fontWeight={600}>
                  {customer.city || '-'}
                </Typography>
              </Grid>

              {customer.is_vip && (
                <Grid item xs={6}>
                  <Typography variant="body2" color="text.secondary">
                    הנחה VIP
                  </Typography>
                  <Typography variant="body1" fontWeight={600}>
                    {customer.discount_rate}%
                  </Typography>
                </Grid>
              )}
            </Grid>
          </Paper>

          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" fontWeight={600} gutterBottom>
              היסטוריית משלוחים
            </Typography>
            <Divider sx={{ mb: 2 }} />

            {customer.deliveryHistory && customer.deliveryHistory.length > 0 ? (
              customer.deliveryHistory.map((delivery) => (
                <Box
                  key={delivery.id}
                  sx={{
                    p: 2,
                    mb: 1,
                    borderRadius: 2,
                    backgroundColor: 'background.default',
                    cursor: 'pointer',
                    '&:hover': {
                      backgroundColor: 'action.hover',
                    },
                  }}
                  onClick={() => navigate(`/deliveries/${delivery.id}`)}
                >
                  <Box
                    sx={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                    }}
                  >
                    <Box>
                      <Typography variant="subtitle2" fontWeight={600}>
                        {delivery.delivery_number}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        {delivery.pickup_city} → {delivery.delivery_city}
                      </Typography>
                    </Box>
                    <Box sx={{ textAlign: 'left' }}>
                      <Typography variant="subtitle2" fontWeight={600}>
                        ₪{delivery.customer_price}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {new Date(delivery.created_at).toLocaleDateString('he-IL')}
                      </Typography>
                    </Box>
                  </Box>
                </Box>
              ))
            ) : (
              <Typography variant="body2" color="text.secondary">
                אין משלוחים
              </Typography>
            )}
          </Paper>
        </Grid>

        <Grid item xs={12} md={4}>
          <Paper sx={{ p: 3, mb: 3 }}>
            <Typography variant="h6" fontWeight={600} gutterBottom>
              סטטיסטיקות
            </Typography>
            <Divider sx={{ mb: 2 }} />

            <Box sx={{ mb: 3 }}>
              <Typography variant="body2" color="text.secondary" gutterBottom>
                סה"כ משלוחים
              </Typography>
              <Typography variant="h4" fontWeight={700}>
                {customer.total_deliveries}
              </Typography>
            </Box>

            <Box sx={{ mb: 3 }}>
              <Typography variant="body2" color="text.secondary" gutterBottom>
                סה"כ הוצאות
              </Typography>
              <Typography variant="h4" fontWeight={700} color="success.main">
                ₪{customer.total_spent?.toLocaleString()}
              </Typography>
            </Box>

            <Divider sx={{ my: 2 }} />

            <Typography variant="body2" color="text.secondary" gutterBottom>
              החודש
            </Typography>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
              <Typography variant="body2">משלוחים:</Typography>
              <Typography variant="body2" fontWeight={600}>
                {customer.stats?.month?.total_deliveries || 0}
              </Typography>
            </Box>
            <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
              <Typography variant="body2">הוצאות:</Typography>
              <Typography variant="body2" fontWeight={600} color="success.main">
                ₪{customer.stats?.month?.total_spent || 0}
              </Typography>
            </Box>
          </Paper>

          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" fontWeight={600} gutterBottom>
              פעולות
            </Typography>
            <Divider sx={{ mb: 2 }} />

            <Button
              fullWidth
              variant="outlined"
              startIcon={<EditIcon />}
              sx={{ mb: 1 }}
            >
              ערוך פרטים
            </Button>

            {!customer.is_vip && (
              <Button
                fullWidth
                variant="contained"
                color="warning"
                startIcon={<StarIcon />}
              >
                קדם ל-VIP
              </Button>
            )}
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
}

export default CustomerDetails;
