import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Paper,
  Typography,
  TextField,
  Button,
  Grid,
  MenuItem,
  Divider,
  Alert,
  Stepper,
  Step,
  StepLabel,
} from '@mui/material';
import {
  ArrowBack as BackIcon,
  Save as SaveIcon,
  Send as SendIcon,
} from '@mui/icons-material';
import deliveryService from '../../services/deliveryService';
import customerService from '../../services/customerService';

const steps = ['פרטי לקוח', 'פרטי משלוח', 'תמחור'];

const vehicleTypes = [
  { value: 'motorcycle', label: 'אופנוע' },
  { value: 'car', label: 'רכב' },
  { value: 'van', label: 'מסחרי' },
  { value: 'truck', label: 'משאית' },
];

const packageSizes = [
  { value: 'small', label: 'קטן' },
  { value: 'medium', label: 'בינוני' },
  { value: 'large', label: 'גדול' },
  { value: 'xlarge', label: 'ענק' },
];

const urgencyLevels = [
  { value: 'normal', label: 'רגיל' },
  { value: 'urgent', label: 'דחוף' },
  { value: 'express', label: 'אקספרס' },
];

function DeliveryCreate() {
  const navigate = useNavigate();
  const [activeStep, setActiveStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  const [formData, setFormData] = useState({
    // Customer
    customer_id: '',
    
    // Pickup
    pickup_address: '',
    pickup_city: '',
    pickup_contact_name: '',
    pickup_contact_phone: '',
    
    // Delivery
    delivery_address: '',
    delivery_city: '',
    delivery_contact_name: '',
    delivery_contact_phone: '',
    
    // Package
    package_size: 'medium',
    package_weight: '',
    package_description: '',
    
    // Type
    delivery_type: 'regular',
    vehicle_type_required: 'motorcycle',
    urgency: 'normal',
    
    // Distance & Time
    distance_km: '',
    
    // Financial
    customer_price: '',
    courier_payment: '',
    commission: '',
    
    // Notes
    notes: '',
    special_instructions: '',
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value,
    }));
    setError('');
  };

  const handleNext = () => {
    setActiveStep((prevActiveStep) => prevActiveStep + 1);
  };

  const handleBack = () => {
    setActiveStep((prevActiveStep) => prevActiveStep - 1);
  };

  const calculateFinancials = () => {
    const basePrice = 30;
    const pricePerKm = 2;
    const distance = parseFloat(formData.distance_km) || 0;
    const urgencyMultiplier = formData.urgency === 'express' ? 1.5 : formData.urgency === 'urgent' ? 1.3 : 1;
    
    const customerPrice = (basePrice + (distance * pricePerKm)) * urgencyMultiplier;
    const commission = customerPrice * 0.2;
    const courierPayment = customerPrice - commission;
    
    setFormData(prev => ({
      ...prev,
      customer_price: customerPrice.toFixed(2),
      commission: commission.toFixed(2),
      courier_payment: courierPayment.toFixed(2),
    }));
  };

  const handleSubmit = async (announce = false) => {
    setLoading(true);
    setError('');
    
    try {
      const response = await deliveryService.create(formData);
      
      if (announce) {
        await deliveryService.announce(response.data.id);
      }
      
      navigate('/deliveries');
    } catch (err) {
      setError(err.response?.data?.message || 'שגיאה ביצירת המשלוח');
    } finally {
      setLoading(false);
    }
  };

  const renderStepContent = (step) => {
    switch (step) {
      case 0:
        return (
          <Grid container spacing={3}>
            <Grid item xs={12}>
              <Typography variant="h6" gutterBottom>
                פרטי לקוח
              </Typography>
            </Grid>
            
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="שם איש קשר לאיסוף"
                name="pickup_contact_name"
                value={formData.pickup_contact_name}
                onChange={handleChange}
                required
              />
            </Grid>
            
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="טלפון איש קשר לאיסוף"
                name="pickup_contact_phone"
                value={formData.pickup_contact_phone}
                onChange={handleChange}
                required
              />
            </Grid>
            
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="שם איש קשר למסירה"
                name="delivery_contact_name"
                value={formData.delivery_contact_name}
                onChange={handleChange}
                required
              />
            </Grid>
            
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="טלפון איש קשר למסירה"
                name="delivery_contact_phone"
                value={formData.delivery_contact_phone}
                onChange={handleChange}
                required
              />
            </Grid>
          </Grid>
        );
        
      case 1:
        return (
          <Grid container spacing={3}>
            <Grid item xs={12}>
              <Typography variant="h6" gutterBottom>
                פרטי משלוח
              </Typography>
            </Grid>
            
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="כתובת איסוף"
                name="pickup_address"
                value={formData.pickup_address}
                onChange={handleChange}
                required
                multiline
                rows={2}
              />
            </Grid>
            
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="עיר איסוף"
                name="pickup_city"
                value={formData.pickup_city}
                onChange={handleChange}
              />
            </Grid>
            
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="כתובת מסירה"
                name="delivery_address"
                value={formData.delivery_address}
                onChange={handleChange}
                required
                multiline
                rows={2}
              />
            </Grid>
            
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="עיר מסירה"
                name="delivery_city"
                value={formData.delivery_city}
                onChange={handleChange}
              />
            </Grid>
            
            <Grid item xs={12} md={4}>
              <TextField
                fullWidth
                select
                label="גודל חבילה"
                name="package_size"
                value={formData.package_size}
                onChange={handleChange}
              >
                {packageSizes.map((option) => (
                  <MenuItem key={option.value} value={option.value}>
                    {option.label}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>
            
            <Grid item xs={12} md={4}>
              <TextField
                fullWidth
                select
                label="סוג רכב נדרש"
                name="vehicle_type_required"
                value={formData.vehicle_type_required}
                onChange={handleChange}
              >
                {vehicleTypes.map((option) => (
                  <MenuItem key={option.value} value={option.value}>
                    {option.label}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>
            
            <Grid item xs={12} md={4}>
              <TextField
                fullWidth
                select
                label="דחיפות"
                name="urgency"
                value={formData.urgency}
                onChange={handleChange}
              >
                {urgencyLevels.map((option) => (
                  <MenuItem key={option.value} value={option.value}>
                    {option.label}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>
            
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="תיאור חבילה"
                name="package_description"
                value={formData.package_description}
                onChange={handleChange}
                multiline
                rows={2}
              />
            </Grid>
            
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="הוראות מיוחדות"
                name="special_instructions"
                value={formData.special_instructions}
                onChange={handleChange}
                multiline
                rows={2}
              />
            </Grid>
          </Grid>
        );
        
      case 2:
        return (
          <Grid container spacing={3}>
            <Grid item xs={12}>
              <Typography variant="h6" gutterBottom>
                תמחור
              </Typography>
            </Grid>
            
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="מרחק (ק״מ)"
                name="distance_km"
                type="number"
                value={formData.distance_km}
                onChange={handleChange}
                onBlur={calculateFinancials}
              />
            </Grid>
            
            <Grid item xs={12} md={6}>
              <Button
                variant="outlined"
                onClick={calculateFinancials}
                fullWidth
                sx={{ height: '56px' }}
              >
                חשב מחיר אוטומטי
              </Button>
            </Grid>
            
            <Grid item xs={12} md={4}>
              <TextField
                fullWidth
                label="מחיר ללקוח (₪)"
                name="customer_price"
                type="number"
                value={formData.customer_price}
                onChange={handleChange}
                required
              />
            </Grid>
            
            <Grid item xs={12} md={4}>
              <TextField
                fullWidth
                label="עמלה (₪)"
                name="commission"
                type="number"
                value={formData.commission}
                onChange={handleChange}
              />
            </Grid>
            
            <Grid item xs={12} md={4}>
              <TextField
                fullWidth
                label="תשלום לשליח (₪)"
                name="courier_payment"
                type="number"
                value={formData.courier_payment}
                onChange={handleChange}
              />
            </Grid>
            
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="הערות"
                name="notes"
                value={formData.notes}
                onChange={handleChange}
                multiline
                rows={3}
              />
            </Grid>
          </Grid>
        );
        
      default:
        return null;
    }
  };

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
          משלוח חדש
        </Typography>
      </Box>

      <Paper sx={{ p: 3 }}>
        <Stepper activeStep={activeStep} sx={{ mb: 4 }}>
          {steps.map((label) => (
            <Step key={label}>
              <StepLabel>{label}</StepLabel>
            </Step>
          ))}
        </Stepper>

        {error && (
          <Alert severity="error" sx={{ mb: 3 }}>
            {error}
          </Alert>
        )}

        {renderStepContent(activeStep)}

        <Divider sx={{ my: 3 }} />

        <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
          <Button
            disabled={activeStep === 0}
            onClick={handleBack}
          >
            אחורה
          </Button>
          
          <Box sx={{ display: 'flex', gap: 2 }}>
            {activeStep === steps.length - 1 ? (
              <>
                <Button
                  variant="outlined"
                  startIcon={<SaveIcon />}
                  onClick={() => handleSubmit(false)}
                  disabled={loading}
                >
                  שמור
                </Button>
                <Button
                  variant="contained"
                  startIcon={<SendIcon />}
                  onClick={() => handleSubmit(true)}
                  disabled={loading}
                >
                  שמור ופרסם
                </Button>
              </>
            ) : (
              <Button
                variant="contained"
                onClick={handleNext}
              >
                הבא
              </Button>
            )}
          </Box>
        </Box>
      </Paper>
    </Box>
  );
}

export default DeliveryCreate;
