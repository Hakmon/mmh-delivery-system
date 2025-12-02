import React, { useState } from 'react';
import {
  Box,
  Paper,
  Typography,
  Tabs,
  Tab,
  TextField,
  Button,
  Grid,
  Divider,
  Switch,
  FormControlLabel,
} from '@mui/material';
import {
  Save as SaveIcon,
} from '@mui/icons-material';
import { useAuthStore } from '../../store/authStore';

function TabPanel({ children, value, index }) {
  return (
    <div hidden={value !== index}>
      {value === index && <Box sx={{ py: 3 }}>{children}</Box>}
    </div>
  );
}

function Settings() {
  const { user, updateProfile } = useAuthStore();
  const [tabValue, setTabValue] = useState(0);

  const [profileData, setProfileData] = useState({
    full_name: user?.full_name || '',
    email: user?.email || '',
    phone: user?.phone || '',
  });

  const [whatsappSettings, setWhatsappSettings] = useState({
    api_key: '',
    phone: '',
    group_id: '',
  });

  const [systemSettings, setSystemSettings] = useState({
    auto_backup: true,
    notifications: true,
    email_reports: false,
  });

  const handleProfileChange = (e) => {
    setProfileData({
      ...profileData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSaveProfile = async () => {
    try {
      await updateProfile(profileData);
      alert('הפרופיל עודכן בהצלחה');
    } catch (error) {
      alert('שגיאה בעדכון הפרופיל');
    }
  };

  return (
    <Box>
      <Typography variant="h4" fontWeight={700} gutterBottom>
        הגדרות
      </Typography>

      <Paper>
        <Tabs
          value={tabValue}
          onChange={(e, newValue) => setTabValue(newValue)}
          sx={{ borderBottom: 1, borderColor: 'divider' }}
        >
          <Tab label="פרופיל" />
          <Tab label="WhatsApp" />
          <Tab label="מערכת" />
          <Tab label="תמחור" />
        </Tabs>

        <Box sx={{ p: 3 }}>
          <TabPanel value={tabValue} index={0}>
            <Typography variant="h6" fontWeight={600} gutterBottom>
              פרטים אישיים
            </Typography>
            <Divider sx={{ mb: 3 }} />

            <Grid container spacing={3}>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="שם מלא"
                  name="full_name"
                  value={profileData.full_name}
                  onChange={handleProfileChange}
                />
              </Grid>

              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="אימייל"
                  name="email"
                  type="email"
                  value={profileData.email}
                  onChange={handleProfileChange}
                />
              </Grid>

              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="טלפון"
                  name="phone"
                  value={profileData.phone}
                  onChange={handleProfileChange}
                />
              </Grid>

              <Grid item xs={12}>
                <Button
                  variant="contained"
                  startIcon={<SaveIcon />}
                  onClick={handleSaveProfile}
                >
                  שמור שינויים
                </Button>
              </Grid>
            </Grid>

            <Divider sx={{ my: 4 }} />

            <Typography variant="h6" fontWeight={600} gutterBottom>
              שינוי סיסמה
            </Typography>
            <Divider sx={{ mb: 3 }} />

            <Grid container spacing={3}>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="סיסמה נוכחית"
                  type="password"
                />
              </Grid>

              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="סיסמה חדשה"
                  type="password"
                />
              </Grid>

              <Grid item xs={12}>
                <Button variant="outlined">
                  שנה סיסמה
                </Button>
              </Grid>
            </Grid>
          </TabPanel>

          <TabPanel value={tabValue} index={1}>
            <Typography variant="h6" fontWeight={600} gutterBottom>
              הגדרות WhatsApp
            </Typography>
            <Divider sx={{ mb: 3 }} />

            <Grid container spacing={3}>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Whapi.Cloud API Key"
                  name="api_key"
                  value={whatsappSettings.api_key}
                  onChange={(e) =>
                    setWhatsappSettings({
                      ...whatsappSettings,
                      api_key: e.target.value,
                    })
                  }
                />
              </Grid>

              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="מספר WhatsApp Business"
                  name="phone"
                  value={whatsappSettings.phone}
                  onChange={(e) =>
                    setWhatsappSettings({
                      ...whatsappSettings,
                      phone: e.target.value,
                    })
                  }
                />
              </Grid>

              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="Group ID של קבוצת שליחים"
                  name="group_id"
                  value={whatsappSettings.group_id}
                  onChange={(e) =>
                    setWhatsappSettings({
                      ...whatsappSettings,
                      group_id: e.target.value,
                    })
                  }
                />
              </Grid>

              <Grid item xs={12}>
                <Button variant="contained" startIcon={<SaveIcon />}>
                  שמור הגדרות WhatsApp
                </Button>
              </Grid>
            </Grid>
          </TabPanel>

          <TabPanel value={tabValue} index={2}>
            <Typography variant="h6" fontWeight={600} gutterBottom>
              הגדרות מערכת
            </Typography>
            <Divider sx={{ mb: 3 }} />

            <Box>
              <FormControlLabel
                control={
                  <Switch
                    checked={systemSettings.auto_backup}
                    onChange={(e) =>
                      setSystemSettings({
                        ...systemSettings,
                        auto_backup: e.target.checked,
                      })
                    }
                  />
                }
                label="גיבוי אוטומטי"
              />
            </Box>

            <Box sx={{ mt: 2 }}>
              <FormControlLabel
                control={
                  <Switch
                    checked={systemSettings.notifications}
                    onChange={(e) =>
                      setSystemSettings({
                        ...systemSettings,
                        notifications: e.target.checked,
                      })
                    }
                  />
                }
                label="התראות"
              />
            </Box>

            <Box sx={{ mt: 2 }}>
              <FormControlLabel
                control={
                  <Switch
                    checked={systemSettings.email_reports}
                    onChange={(e) =>
                      setSystemSettings({
                        ...systemSettings,
                        email_reports: e.target.checked,
                      })
                    }
                  />
                }
                label="דוחות באימייל"
              />
            </Box>

            <Box sx={{ mt: 3 }}>
              <Button variant="contained" startIcon={<SaveIcon />}>
                שמור הגדרות
              </Button>
            </Box>
          </TabPanel>

          <TabPanel value={tabValue} index={3}>
            <Typography variant="h6" fontWeight={600} gutterBottom>
              הגדרות תמחור
            </Typography>
            <Divider sx={{ mb: 3 }} />

            <Grid container spacing={3}>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="מחיר בסיס (₪)"
                  type="number"
                  defaultValue="30"
                />
              </Grid>

              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="מחיר לק״מ (₪)"
                  type="number"
                  defaultValue="2"
                />
              </Grid>

              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="אחוז עמלה ברירת מחדל (%)"
                  type="number"
                  defaultValue="20"
                />
              </Grid>

              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="מכפיל דחוף"
                  type="number"
                  defaultValue="1.3"
                />
              </Grid>

              <Grid item xs={12}>
                <Button variant="contained" startIcon={<SaveIcon />}>
                  שמור הגדרות תמחור
                </Button>
              </Grid>
            </Grid>
          </TabPanel>
        </Box>
      </Paper>
    </Box>
  );
}

export default Settings;
