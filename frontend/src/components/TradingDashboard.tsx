import React, { useState } from 'react';
import {
  Box,
  Grid,
  Card,
  CardContent,
  Typography,
  Tabs,
  Tab,
  Paper,
  useTheme,
  Button,
  IconButton,
  Tooltip
} from '@mui/material';
import {
  DashboardOutlined,
  TrendingUp,
  AccountBalance,
  Assessment,
  ShoppingCart,
  Settings,
  Refresh,
  Fullscreen
} from '@mui/icons-material';
import { OrderPlacement, PositionsTable, PerformanceAnalytics } from './Trading';
import DashboardComponent from './Dashboard';
import { TradingChart } from './Charts';

interface TradingDashboardProps {
  accountId?: string;
}

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

const TabPanel: React.FC<TabPanelProps> = ({ children, value, index, ...other }) => {
  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`trading-tabpanel-${index}`}
      aria-labelledby={`trading-tab-${index}`}
      {...other}
    >
      {value === index && <Box>{children}</Box>}
    </div>
  );
};

const TradingDashboard: React.FC<TradingDashboardProps> = ({ 
  accountId = 'demo' 
}) => {
  const theme = useTheme();
  const [activeTab, setActiveTab] = useState(0);
  const [selectedSymbol, setSelectedSymbol] = useState<string>('RELIANCE');
  const [refreshKey, setRefreshKey] = useState(0);

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setActiveTab(newValue);
  };

  const handleRefresh = () => {
    setRefreshKey(prev => prev + 1);
  };

  const handleSymbolSelect = (symbol: string) => {
    setSelectedSymbol(symbol);
    setActiveTab(1); // Switch to trading tab when a symbol is selected
  };

  return (
    <Box sx={{ height: '100vh', display: 'flex', flexDirection: 'column' }}>
      {/* Header */}
      <Paper 
        elevation={1} 
        sx={{ 
          px: 3, 
          py: 2, 
          borderRadius: 0,
          borderBottom: 1,
          borderColor: 'divider'
        }}
      >
        <Box display="flex" alignItems="center" justifyContent="space-between">
          <Box display="flex" alignItems="center" gap={2}>
            <DashboardOutlined color="primary" fontSize="large" />
            <Box>
              <Typography variant="h5" fontWeight="bold">
                Trading Dashboard
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Account: {accountId.toUpperCase()} | Real-time market data
              </Typography>
            </Box>
          </Box>
          
          <Box display="flex" alignItems="center" gap={1}>
            <Tooltip title="Refresh All Data">
              <IconButton onClick={handleRefresh} color="primary">
                <Refresh />
              </IconButton>
            </Tooltip>
            <Tooltip title="Fullscreen Mode">
              <IconButton color="primary">
                <Fullscreen />
              </IconButton>
            </Tooltip>
            <Button 
              variant="contained" 
              startIcon={<Settings />}
              size="small"
            >
              Settings
            </Button>
          </Box>
        </Box>
      </Paper>

      {/* Navigation Tabs */}
      <Paper 
        elevation={0} 
        sx={{ 
          borderBottom: 1, 
          borderColor: 'divider',
          bgcolor: 'background.default'
        }}
      >
        <Tabs 
          value={activeTab} 
          onChange={handleTabChange}
          variant="scrollable"
          scrollButtons="auto"
          sx={{ px: 2 }}
        >
          <Tab 
            icon={<DashboardOutlined />} 
            label="Overview" 
            iconPosition="start"
          />
          <Tab 
            icon={<ShoppingCart />} 
            label="Trading" 
            iconPosition="start"
          />
          <Tab 
            icon={<AccountBalance />} 
            label="Positions" 
            iconPosition="start"
          />
          <Tab 
            icon={<Assessment />} 
            label="Analytics" 
            iconPosition="start"
          />
        </Tabs>
      </Paper>

      {/* Main Content */}
      <Box sx={{ flexGrow: 1, overflow: 'hidden' }}>
        <TabPanel value={activeTab} index={0}>
          {/* Overview Tab */}
          <Box sx={{ height: 'calc(100vh - 140px)', overflow: 'auto', p: 3 }}>
            <Grid container spacing={3}>
              {/* Portfolio Overview */}
              <Grid item xs={12}>
                <DashboardComponent />
              </Grid>
              
              {/* Quick Trading Section */}
              <Grid item xs={12} lg={6}>
                <Card>
                  <CardContent>
                    <Typography variant="h6" gutterBottom>
                      Quick Trade
                    </Typography>
                    <OrderPlacement 
                      symbol={selectedSymbol}
                    />
                  </CardContent>
                </Card>
              </Grid>
              
              {/* Market Overview Chart */}
              <Grid item xs={12} lg={6}>
                <Card>
                  <CardContent>
                    <Typography variant="h6" gutterBottom>
                      {selectedSymbol} Chart
                    </Typography>
                    <Box sx={{ height: 300 }}>
                      <TradingChart 
                        symbol={selectedSymbol}
                        height={300}
                      />
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
            </Grid>
          </Box>
        </TabPanel>

        <TabPanel value={activeTab} index={1}>
          {/* Trading Tab */}
          <Box sx={{ height: 'calc(100vh - 140px)', overflow: 'hidden' }}>
            <Grid container spacing={0} sx={{ height: '100%' }}>
              {/* Chart Section */}
              <Grid item xs={12} lg={8} sx={{ height: '100%' }}>
                <Box sx={{ height: '100%', p: 2 }}>
                  <Card sx={{ height: '100%' }}>
                    <CardContent sx={{ height: '100%', p: 1 }}>
                      <Box sx={{ height: 'calc(100% - 20px)' }}>
                        <TradingChart 
                          symbol={selectedSymbol}
                          height={600}
                        />
                      </Box>
                    </CardContent>
                  </Card>
                </Box>
              </Grid>
              
              {/* Order Panel */}
              <Grid item xs={12} lg={4} sx={{ height: '100%' }}>
                <Box sx={{ height: '100%', p: 2, pl: 0 }}>
                  <Card sx={{ height: '100%' }}>
                    <CardContent sx={{ height: '100%', overflow: 'auto' }}>
                      <Typography variant="h6" gutterBottom>
                        Place Order
                      </Typography>
                      <OrderPlacement 
                        symbol={selectedSymbol}
                      />
                    </CardContent>
                  </Card>
                </Box>
              </Grid>
            </Grid>
          </Box>
        </TabPanel>

        <TabPanel value={activeTab} index={2}>
          {/* Positions Tab */}
          <Box sx={{ height: 'calc(100vh - 140px)', overflow: 'auto', p: 3 }}>
            <PositionsTable 
              accountId={accountId}
              onPositionSelect={(position) => {
                setSelectedSymbol(position.symbol);
                setActiveTab(1); // Switch to trading tab
              }}
              refreshInterval={30000}
            />
          </Box>
        </TabPanel>

        <TabPanel value={activeTab} index={3}>
          {/* Analytics Tab */}
          <Box sx={{ height: 'calc(100vh - 140px)', overflow: 'auto', p: 3 }}>
            <PerformanceAnalytics accountId={accountId} />
          </Box>
        </TabPanel>
      </Box>
    </Box>
  );
};

export default TradingDashboard;
