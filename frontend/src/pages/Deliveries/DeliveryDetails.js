import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Box,
  Paper,
  Typography,
  Button,
  Grid,
  Chip,
  Divider,
  CircularProgress,
  Alert,
} from '@mui/material';
import {
  Timeline,
  TimelineItem,
  TimelineSeparator,
  TimelineConnector,
  TimelineContent,
  TimelineDot,
  TimelineOppositeContent,
} from '@mui/lab';
import {
  ArrowBack as BackIcon,
  WhatsApp as WhatsAppIcon,
  Edit as EditIcon,
  LocalShipping,
  CheckCircle,
  Cancel,
} from '@mui/icons-material';
import deliveryService from '../../services/deliveryService';

const statusLabels = {
  pending: 'ממתין',
  assigned: 'הוקצה',
  picked_up: 'נאסף',
  in_transit: 'בדרך',
  delivered: 'נמסר',
  cancelled: 'בוטל',
};

function DeliveryDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [delivery, setDelivery] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchDelivery();
  }, [id]);

  const fetchDelivery = async () => {
    try {
      const response = await deliveryService.getById(id);
      setDelivery(response.data);
    } catch (err) {
      setError('שגיאה בטעינת המשלוח');
    } finally {
      setLoading(false);
    }
  };

  const handleAnnounce = async () => {
    try {
      await deliveryService.announce(id);
      alert('המשלוח פורסם בהצלחה!');
    } catch (err) {
      alert('שגיאה בפרסום המשלוח');
    }
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 5 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (error || !delivery) {
    return (
      <Alert severity="error">{error || 'משלוח לא נמצא'}</Alert>
    );
  }

  return (
    <Box>
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
        <Button
          startIcon={<BackIcon />}
          onClick={() => navigate('/deliveries')}
          sx={{ mr: 2 }}
        >
          חזור
        </Button>
        <Typography variant="h4" fontWeight={700}>
          משלוח {delivery.delivery_number}
        </Typography>
        <Chip
          label={statusLabels[delivery.status]}
          className={`status-${delivery.status}`}
          sx={{ mr: 2 }}
        />
      </Box>

      <Grid container spacing={3}>
        <Grid item xs={12} md={8}>
          <Paper sx={{ p: 3, mb: 3 }}>
            <Typography variant="h6" fontWeight={600} gutterBottom>
              פרטי משלוח
            </Typography>
            <Divider sx={{ mb: 2 }} />

            <Grid container spacing={2}>
              <Grid item xs={6}>
                <Typography variant="body2" color="text.secondary">
                  לקוח
                </Typography>
                <Typography variant="body1" fontWeight={600}>
                  {delivery.customer_name}
                </Typography>
              </Grid>

              <Grid item xs={6}>
                <Typography variant="body2" color="text.secondary">
                  שליח
                </Typography>
                <Typography variant="body1" fontWeight={600}>
                  {delivery.courier_name || 'לא משוייך'}
                </Typography>
              </Grid>

              <Grid item xs={12}>
                <Divider sx={{ my: 2 }} />
              </Grid>

              <Grid item xs={12} md={6}>
                <Typography variant="subtitle2" fontWeight={600} gutterBottom>
                  איסוף
                </Typography>
                <Typography variant="body2">
                  {delivery.pickup_address}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {delivery.pickup_city}
                </Typography>
                {delivery.pickup_contact_name && (
                  <>
                    <Typography variant="body2" sx={{ mt: 1 }}>
                      איש קשר: {delivery.pickup_contact_name}
                    </Typography>
                    <Typography variant="body2">
                      טלפון: {delivery.pickup_contact_phone}
                    </Typography>
                  </>
                )}
              </Grid>

              <Grid item xs={12} md={6}>
                <Typography variant="subtitle2" fontWeight={600} gutterBottom>
                  מסירה
                </Typography>
                <Typography variant="body2">
                  {delivery.delivery_address}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {delivery.delivery_city}
                </Typography>
                {delivery.delivery_contact_name && (
                  <>
                    <Typography variant="body2" sx={{ mt: 1 }}>
                      איש קשר: {delivery.delivery_contact_name}
                    </Typography>
                    <Typography variant="body2">
                      טלפון: {delivery.delivery_contact_phone}
                    </Typography>
                  </>
                )}
              </Grid>

              <Grid item xs={12}>
                <Divider sx={{ my: 2 }} />
              </Grid>

              <Grid item xs={6}>
                <Typography variant="body2" color="text.secondary">
                  גודל חבילה
                </Typography>
                <Typography variant="body1">
                  {delivery.package_size}
                </Typography>
              </Grid>

              <Grid item xs={6}>
                <Typography variant="body2" color="text.secondary">
                  סוג רכב
                </Typography>
                <Typography variant="body1">
                  {delivery.vehicle_type_required}
                </Typography>
              </Grid>

              <Grid item xs={6}>
                <Typography variant="body2" color="text.secondary">
                  מרחק
                </Typography>
                <Typography variant="body1">
                  {delivery.distance_km} ק"מ
                </Typography>
              </Grid>

              <Grid item xs={6}>
                <Typography variant="body2" color="text.secondary">
                  דחיפות
                </Typography>
                <Typography variant="body1">
                  {delivery.urgency}
                </Typography>
              </Grid>

              {delivery.package_description && (
                <Grid item xs={12}>
                  <Typography variant="body2" color="text.secondary">
                    תיאור חבילה
                  </Typography>
                  <Typography variant="body1">
                    {delivery.package_description}
                  </Typography>
                </Grid>
              )}

              {delivery.notes && (
                <Grid item xs={12}>
                  <Typography variant="body2" color="text.secondary">
                    הערות
                  </Typography>
                  <Typography variant="body1">
                    {delivery.notes}
                  </Typography>
                </Grid>
              )}
            </Grid>
          </Paper>

          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" fontWeight={600} gutterBottom>
              היסטוריה
            </Typography>
            <Divider sx={{ mb: 2 }} />

            <Timeline position="left">
              {delivery.history?.map((item, index) => (
                <TimelineItem key={index}>
                  <TimelineOppositeContent color="text.secondary">
                    {new Date(item.created_at).toLocaleString('he-IL')}
                  </TimelineOppositeContent>
                  <TimelineSeparator>
                    <TimelineDot color="primary">
                      {item.status === 'delivered' ? <CheckCircle /> : 
                       item.status === 'cancelled' ? <Cancel /> : 
                       <LocalShipping />}
                    </TimelineDot>
                    {index < delivery.history.length - 1 && <TimelineConnector />}
                  </TimelineSeparator>
                  <TimelineContent>
                    <Typography variant="subtitle2" fontWeight={600}>
                      {statusLabels[item.status]}
                    </Typography>
                    {item.notes && (
                      <Typography variant="body2" color="text.secondary">
                        {item.notes}
                      </Typography>
                    )}
                    {item.user_name && (
                      <Typography variant="caption" color="text.secondary">
                        ע״י {item.user_name}
                      </Typography>
                    )}
                  </TimelineContent>
                </TimelineItem>
              ))}
            </Timeline>
          </Paper>
        </Grid>

        <Grid item xs={12} md={4}>
          <Paper sx={{ p: 3, mb: 3 }}>
            <Typography variant="h6" fontWeight={600} gutterBottom>
              פיננסי
            </Typography>
            <Divider sx={{ mb: 2 }} />

            <Box sx={{ mb: 2 }}>
              <Typography variant="body2" color="text.secondary">
                מחיר ללקוח
              </Typography>
              <Typography variant="h5" fontWeight={700} color="primary.main">
                ₪{delivery.customer_price}
              </Typography>
            </Box>

            <Box sx={{ mb: 2 }}>
              <Typography variant="body2" color="text.secondary">
                תשלום לשליח
              </Typography>
              <Typography variant="h6" fontWeight={600}>
                ₪{delivery.courier_payment}
              </Typography>
            </Box>

            <Box sx={{ mb: 2 }}>
              <Typography variant="body2" color="text.secondary">
                עמלה
              </Typography>
              <Typography variant="h6" fontWeight={600}>
                ₪{delivery.commission}
              </Typography>
            </Box>

            <Divider sx={{ my: 2 }} />

            <Box>
              <Typography variant="body2" color="text.secondary">
                רווח נקי
              </Typography>
              <Typography variant="h6" fontWeight={700} color="success.main">
                ₪{delivery.profit}
              </Typography>
            </Box>
          </Paper>

          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" fontWeight={600} gutterBottom>
              פעולות
            </Typography>
            <Divider sx={{ mb: 2 }} />

            {delivery.status === 'pending' && (
              <Button
                fullWidth
                variant="contained"
                startIcon={<WhatsAppIcon />}
                onClick={handleAnnounce}
                sx={{ mb: 1 }}
              >
                פרסם ב-WhatsApp
              </Button>
            )}

            <Button
              fullWidth
              variant="outlined"
              startIcon={<EditIcon />}
              sx={{ mb: 1 }}
            >
              ערוך משלוח
            </Button>
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
}

export default DeliveryDetails;
