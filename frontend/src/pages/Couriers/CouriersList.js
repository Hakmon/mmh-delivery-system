import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Grid,
  Card,
  CardContent,
  Typography,
  Button,
  Avatar,
  Chip,
  IconButton,
  TextField,
  InputAdornment,
  CircularProgress,
  Rating,
} from '@mui/material';
import {
  Add as AddIcon,
  Search as SearchIcon,
  Phone as PhoneIcon,
  DirectionsCar as CarIcon,
} from '@mui/icons-material';
import { motion } from 'framer-motion';
import courierService from '../../services/courierService';

const statusColors = {
  available: 'success',
  busy: 'warning',
  offline: 'default',
  blocked: 'error',
};

const statusLabels = {
  available: 'פנוי',
  busy: 'עסוק',
  offline: 'לא מחובר',
  blocked: 'חסום',
};

function CouriersList() {
  const navigate = useNavigate();
  const [couriers, setCouriers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    fetchCouriers();
  }, []);

  const fetchCouriers = async () => {
    setLoading(true);
    try {
      const response = await courierService.getAll({ search });
      setCouriers(response.data);
    } catch (error) {
      console.error('Error fetching couriers:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = () => {
    fetchCouriers();
  };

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
          שליחים
        </Typography>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          size="large"
        >
          הוסף שליח
        </Button>
      </Box>

      <Box sx={{ mb: 3 }}>
        <TextField
          placeholder="חיפוש שליח..."
          variant="outlined"
          size="small"
          fullWidth
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon />
              </InputAdornment>
            ),
          }}
        />
      </Box>

      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 5 }}>
          <CircularProgress />
        </Box>
      ) : (
        <Grid container spacing={3}>
          {couriers.map((courier, index) => (
            <Grid item xs={12} sm={6} md={4} key={courier.id}>
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: index * 0.05 }}
              >
                <Card
                  sx={{
                    height: '100%',
                    cursor: 'pointer',
                    transition: 'all 0.3s ease',
                    '&:hover': {
                      transform: 'translateY(-4px)',
                      boxShadow: 4,
                    },
                  }}
                  onClick={() => navigate(`/couriers/${courier.id}`)}
                >
                  <CardContent>
                    <Box
                      sx={{
                        display: 'flex',
                        alignItems: 'center',
                        mb: 2,
                      }}
                    >
                      <Avatar
                        src={courier.avatar_url}
                        sx={{
                          width: 56,
                          height: 56,
                          mr: 2,
                          bgcolor: 'primary.main',
                        }}
                      >
                        {courier.full_name?.charAt(0)}
                      </Avatar>
                      <Box sx={{ flexGrow: 1 }}>
                        <Typography variant="h6" fontWeight={600}>
                          {courier.full_name}
                        </Typography>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                          <Rating
                            value={courier.rating}
                            readOnly
                            size="small"
                            precision={0.1}
                          />
                          <Typography variant="caption" color="text.secondary">
                            ({courier.rating?.toFixed(1)})
                          </Typography>
                        </Box>
                      </Box>
                      <Chip
                        label={statusLabels[courier.status]}
                        color={statusColors[courier.status]}
                        size="small"
                      />
                    </Box>

                    <Box sx={{ mb: 2 }}>
                      <Box
                        sx={{
                          display: 'flex',
                          alignItems: 'center',
                          mb: 1,
                        }}
                      >
                        <PhoneIcon fontSize="small" sx={{ mr: 1, color: 'text.secondary' }} />
                        <Typography variant="body2">
                          {courier.phone}
                        </Typography>
                      </Box>
                      <Box
                        sx={{
                          display: 'flex',
                          alignItems: 'center',
                        }}
                      >
                        <CarIcon fontSize="small" sx={{ mr: 1, color: 'text.secondary' }} />
                        <Typography variant="body2">
                          {courier.vehicle_type} • {courier.license_plate}
                        </Typography>
                      </Box>
                    </Box>

                    <Box
                      sx={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        pt: 2,
                        borderTop: '1px solid',
                        borderColor: 'divider',
                      }}
                    >
                      <Box>
                        <Typography variant="caption" color="text.secondary">
                          משלוחים
                        </Typography>
                        <Typography variant="h6" fontWeight={600}>
                          {courier.total_deliveries}
                        </Typography>
                      </Box>
                      <Box>
                        <Typography variant="caption" color="text.secondary">
                          הושלמו
                        </Typography>
                        <Typography variant="h6" fontWeight={600} color="success.main">
                          {courier.completed_deliveries}
                        </Typography>
                      </Box>
                      <Box>
                        <Typography variant="caption" color="text.secondary">
                          בוטלו
                        </Typography>
                        <Typography variant="h6" fontWeight={600} color="error.main">
                          {courier.cancelled_deliveries}
                        </Typography>
                      </Box>
                    </Box>
                  </CardContent>
                </Card>
              </motion.div>
            </Grid>
          ))}
        </Grid>
      )}

      {!loading && couriers.length === 0 && (
        <Box sx={{ textAlign: 'center', py: 5 }}>
          <Typography variant="body1" color="text.secondary">
            לא נמצאו שליחים
          </Typography>
        </Box>
      )}
    </Box>
  );
}

export default CouriersList;
