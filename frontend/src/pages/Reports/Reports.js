import React, { useState } from 'react';
import {
  Box,
  Paper,
  Typography,
  Grid,
  TextField,
  Button,
  Card,
  CardContent,
  Divider,
} from '@mui/material';
import {
  Download as DownloadIcon,
  DateRange as DateIcon,
} from '@mui/icons-material';
import dashboardService from '../../services/dashboardService';

function Reports() {
  const [dateRange, setDateRange] = useState({
    start: '',
    end: '',
  });
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleGenerateReport = async () => {
    if (!dateRange.start || !dateRange.end) {
      alert('נא לבחור טווח תאריכים');
      return;
    }

    setLoading(true);
    try {
      const response = await dashboardService.getFinancialReport(
        dateRange.start,
        dateRange.end
      );
      setReport(response.data);
    } catch (error) {
      console.error('Error generating report:', error);
      alert('שגיאה ביצירת הדוח');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box>
      <Typography variant="h4" fontWeight={700} gutterBottom>
        דוחות
      </Typography>

      <Paper sx={{ p: 3, mb: 3 }}>
        <Typography variant="h6" fontWeight={600} gutterBottom>
          דוח פיננסי
        </Typography>
        <Divider sx={{ mb: 3 }} />

        <Grid container spacing={2} sx={{ mb: 2 }}>
          <Grid item xs={12} md={4}>
            <TextField
              fullWidth
              label="מתאריך"
              type="date"
              value={dateRange.start}
              onChange={(e) =>
                setDateRange({ ...dateRange, start: e.target.value })
              }
              InputLabelProps={{ shrink: true }}
            />
          </Grid>

          <Grid item xs={12} md={4}>
            <TextField
              fullWidth
              label="עד תאריך"
              type="date"
              value={dateRange.end}
              onChange={(e) =>
                setDateRange({ ...dateRange, end: e.target.value })
              }
              InputLabelProps={{ shrink: true }}
            />
          </Grid>

          <Grid item xs={12} md={4}>
            <Button
              fullWidth
              variant="contained"
              startIcon={<DateIcon />}
              onClick={handleGenerateReport}
              disabled={loading}
              sx={{ height: '56px' }}
            >
              {loading ? 'מייצר דוח...' : 'הפק דוח'}
            </Button>
          </Grid>
        </Grid>

        {report && (
          <>
            <Divider sx={{ my: 3 }} />

            <Grid container spacing={3}>
              <Grid item xs={12} md={3}>
                <Card>
                  <CardContent>
                    <Typography variant="body2" color="text.secondary" gutterBottom>
                      סה"כ משלוחים
                    </Typography>
                    <Typography variant="h4" fontWeight={700}>
                      {report.overall?.total_deliveries || 0}
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>

              <Grid item xs={12} md={3}>
                <Card>
                  <CardContent>
                    <Typography variant="body2" color="text.secondary" gutterBottom>
                      סה"כ הכנסות
                    </Typography>
                    <Typography variant="h4" fontWeight={700} color="primary.main">
                      ₪{report.overall?.total_revenue?.toLocaleString() || 0}
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>

              <Grid item xs={12} md={3}>
                <Card>
                  <CardContent>
                    <Typography variant="body2" color="text.secondary" gutterBottom>
                      תשלומים לשליחים
                    </Typography>
                    <Typography variant="h4" fontWeight={700} color="warning.main">
                      ₪{report.overall?.total_courier_payment?.toLocaleString() || 0}
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>

              <Grid item xs={12} md={3}>
                <Card>
                  <CardContent>
                    <Typography variant="body2" color="text.secondary" gutterBottom>
                      רווח נקי
                    </Typography>
                    <Typography variant="h4" fontWeight={700} color="success.main">
                      ₪{report.overall?.total_profit?.toLocaleString() || 0}
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
            </Grid>

            <Box sx={{ mt: 3 }}>
              <Button
                variant="outlined"
                startIcon={<DownloadIcon />}
                onClick={() => alert('ייצוא לאקסל - בפיתוח')}
              >
                ייצא לאקסל
              </Button>
            </Box>
          </>
        )}
      </Paper>

      <Grid container spacing={3}>
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" fontWeight={600} gutterBottom>
              דוחות מהירים
            </Typography>
            <Divider sx={{ mb: 2 }} />

            <Button fullWidth variant="outlined" sx={{ mb: 1 }}>
              דוח יומי
            </Button>
            <Button fullWidth variant="outlined" sx={{ mb: 1 }}>
              דוח שבועי
            </Button>
            <Button fullWidth variant="outlined" sx={{ mb: 1 }}>
              דוח חודשי
            </Button>
            <Button fullWidth variant="outlined">
              דוח שנתי
            </Button>
          </Paper>
        </Grid>

        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" fontWeight={600} gutterBottom>
              דוחות מתקדמים
            </Typography>
            <Divider sx={{ mb: 2 }} />

            <Button fullWidth variant="outlined" sx={{ mb: 1 }}>
              דוח ביצועי שליחים
            </Button>
            <Button fullWidth variant="outlined" sx={{ mb: 1 }}>
              דוח לקוחות מובילים
            </Button>
            <Button fullWidth variant="outlined" sx={{ mb: 1 }}>
              דוח אזורים
            </Button>
            <Button fullWidth variant="outlined">
              דוח זמני תגובה
            </Button>
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
}

export default Reports;
