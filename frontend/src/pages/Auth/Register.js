import React, { useState } from 'react';
import { useNavigate, Link as RouterLink } from 'react-router-dom';
import {
  TextField,
  Button,
  Box,
  Typography,
  Link,
  Alert,
  InputAdornment,
  IconButton,
} from '@mui/material';
import {
  Visibility,
  VisibilityOff,
  PersonAdd as RegisterIcon,
} from '@mui/icons-material';
import { useAuthStore } from '../../store/authStore';

function Register() {
  const navigate = useNavigate();
  const { register, loading, error } = useAuthStore();

  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    full_name: '',
    phone: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [formError, setFormError] = useState('');

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
    setFormError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (
      !formData.username ||
      !formData.email ||
      !formData.password ||
      !formData.full_name
    ) {
      setFormError('נא למלא את כל השדות החובה');
      return;
    }

    if (formData.password.length < 6) {
      setFormError('הסיסמה חייבת להכיל לפחות 6 תווים');
      return;
    }

    const result = await register(formData);

    if (result.success) {
      navigate('/');
    } else {
      setFormError(result.error || 'הרישום נכשל');
    }
  };

  return (
    <Box component="form" onSubmit={handleSubmit} noValidate>
      <Typography variant="h5" component="h2" gutterBottom fontWeight={600}>
        הרשמה
      </Typography>

      {(formError || error) && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {formError || error}
        </Alert>
      )}

      <TextField
        margin="normal"
        required
        fullWidth
        id="full_name"
        label="שם מלא"
        name="full_name"
        autoComplete="name"
        autoFocus
        value={formData.full_name}
        onChange={handleChange}
      />

      <TextField
        margin="normal"
        required
        fullWidth
        id="username"
        label="שם משתמש"
        name="username"
        autoComplete="username"
        value={formData.username}
        onChange={handleChange}
      />

      <TextField
        margin="normal"
        required
        fullWidth
        id="email"
        label="אימייל"
        name="email"
        autoComplete="email"
        type="email"
        value={formData.email}
        onChange={handleChange}
      />

      <TextField
        margin="normal"
        fullWidth
        id="phone"
        label="טלפון"
        name="phone"
        autoComplete="tel"
        value={formData.phone}
        onChange={handleChange}
      />

      <TextField
        margin="normal"
        required
        fullWidth
        name="password"
        label="סיסמה"
        type={showPassword ? 'text' : 'password'}
        id="password"
        autoComplete="new-password"
        value={formData.password}
        onChange={handleChange}
        InputProps={{
          endAdornment: (
            <InputAdornment position="end">
              <IconButton
                onClick={() => setShowPassword(!showPassword)}
                edge="end"
              >
                {showPassword ? <VisibilityOff /> : <Visibility />}
              </IconButton>
            </InputAdornment>
          ),
        }}
      />

      <Button
        type="submit"
        fullWidth
        variant="contained"
        size="large"
        disabled={loading}
        startIcon={<RegisterIcon />}
        sx={{ mt: 3, mb: 2, py: 1.5 }}
      >
        {loading ? 'נרשם...' : 'הירשם'}
      </Button>

      <Box sx={{ textAlign: 'center', mt: 2 }}>
        <Typography variant="body2" color="text.secondary">
          כבר יש לך חשבון?{' '}
          <Link
            component={RouterLink}
            to="/login"
            sx={{ fontWeight: 600, textDecoration: 'none' }}
          >
            התחבר
          </Link>
        </Typography>
      </Box>
    </Box>
  );
}

export default Register;
