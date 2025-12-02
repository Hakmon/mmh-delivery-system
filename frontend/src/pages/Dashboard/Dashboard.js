import React, { useEffect, useState } from 'react';
import {
  Grid,
  Card,
  CardContent,
  Typography,
  Box,
  Paper,
  IconButton,
  Chip,
  LinearProgress,
} from '@mui/material';
import {
  LocalShipping,
  TrendingUp,
  People,
  AttachMoney,
  Refresh,
  CheckCircle,
  PendingActions,
  LocalTaxi,
} from '@mui/icons-material';
import { motion } from 'framer-motion';
import dashboardService from '../../services/dashboardService';

// Stat Card Component
const StatCard = ({ title, value, icon, color, trend }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.4 }}
  >
    <Card
      sx={{
        height: '100%',
        background: `linear-gradient(135deg, ${color}15 0%, ${color}05 100%)`,
        border: `1px solid ${color}30`,
        transition: 'all 0.3s ease',
        '&:hover': {
          transform: 'translateY(-4px)',
          boxShadow: 4,
        },
      }}
    >
      <CardContent>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
          <Box
            sx={{
              width: 56,
              height: 56,
              borderRadius: 2,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: `${color}20`,
              color: color,
            }}
          >
            {icon}
          </Box>
          {trend && (
            <Chip
              label={trend}
              size="small"
              color={trend.startsWith('+') ? 'success' : 'error'}
              sx={{ fontWeight: 600 }}
            />
          )}
        </Box>
        <Typography variant="h4" fontWeight={700} gutterBottom>
          {value}
        </Typography>
        <Typography variant="body2" color="text.secondary">
          {title}
        </Typography>
      </CardContent>
    </Card>
  </motion.div>
);

function Dashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [period, setPeriod] = useState('today');

  const fetchDashboard = async () => {
    setLoading(true);
    try {
      const response = await dashboardService.getDashboard(period);
      setStats(response.data);
    } catch (error) {
      console.error('Error fetching dashboard:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, [period]);

  if (loading) {
    return (
      <Box>
        <Typography variant="h4" gutterBottom>
          לוח בקרה
        </Typography>
        <LinearProgress />
      </Box>
    );
  }

  return (
    <Box>
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          mb: 3,
        }}
      >
        <Typography variant="h4" fontWeight={700}>
          לוח בקרה
        </Typography>
        <IconButton onClick={fetchDashboard} color="primary">
          <Refresh />
        </IconButton>
      </Box>

      {/* Stats Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="משלוחים היום"
            value={stats?.deliveries?.total_deliveries || 0}
            icon={<LocalShipping fontSize="large" />}
            color="#1976d2"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="משלוחים פעילים"
            value={stats?.deliveries?.in_progress || 0}
            icon={<LocalTaxi fontSize="large" />}
            color="#ed6c02"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="הושלמו"
            value={stats?.deliveries?.delivered || 0}
            icon={<CheckCircle fontSize="large" />}
            color="#2e7d32"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="הכנסות"
            value={`₪${stats?.deliveries?.total_revenue?.toLocaleString() || 0}`}
            icon={<AttachMoney fontSize="large" />}
            color="#9c27b0"
          />
        </Grid>
      </Grid>

      {/* Couriers & Customers */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" fontWeight={600} gutterBottom>
                שליחים
              </Typography>
              <Box sx={{ mt: 2 }}>
                <Box
                  sx={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    mb: 1,
                  }}
                >
                  <Typography variant="body2">פנויים</Typography>
                  <Typography variant="body2" fontWeight={600}>
                    {stats?.couriers?.available || 0}
                  </Typography>
                </Box>
                <Box
                  sx={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    mb: 1,
                  }}
                >
                  <Typography variant="body2">עסוקים</Typography>
                  <Typography variant="body2" fontWeight={600}>
                    {stats?.couriers?.busy || 0}
                  </Typography>
                </Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                  <Typography variant="body2">לא מחוברים</Typography>
                  <Typography variant="body2" fontWeight={600}>
                    {stats?.couriers?.offline || 0}
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" fontWeight={600} gutterBottom>
                לקוחות
              </Typography>
              <Box sx={{ mt: 2 }}>
                <Box
                  sx={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    mb: 1,
                  }}
                >
                  <Typography variant="body2">סה"כ לקוחות</Typography>
                  <Typography variant="body2" fontWeight={600}>
                    {stats?.customers?.total || 0}
                  </Typography>
                </Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                  <Typography variant="body2">לקוחות VIP</Typography>
                  <Typography variant="body2" fontWeight={600}>
                    {stats?.customers?.vip || 0}
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Active Deliveries */}
      <Paper sx={{ p: 3 }}>
        <Typography variant="h6" fontWeight={600} gutterBottom>
          משלוחים פעילים
        </Typography>
        {stats?.activeDeliveries && stats.activeDeliveries.length > 0 ? (
          <Box sx={{ mt: 2 }}>
            {stats.activeDeliveries.slice(0, 5).map((delivery) => (
              <Box
                key={delivery.id}
                sx={{
                  p: 2,
                  mb: 1,
                  borderRadius: 2,
                  backgroundColor: 'background.default',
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
                    {delivery.customer_name} • {delivery.courier_name || 'לא משוייך'}
                  </Typography>
                </Box>
                <Chip
                  label={delivery.status}
                  size="small"
                  className={`status-${delivery.status}`}
                />
              </Box>
            ))}
          </Box>
        ) : (
          <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
            אין משלוחים פעילים כרגע
          </Typography>
        )}
      </Paper>
    </Box>
  );
}

export default Dashboard;
