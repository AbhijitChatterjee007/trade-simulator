import React, { useState, useEffect } from 'react';
import {
  Box,
  Paper,
  Typography,
  Grid,
  Card,
  CardContent,
  Chip,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  LinearProgress,
  useTheme,
  Tabs,
  Tab,
} from '@mui/material';
import {
  TrendingUp,
  TrendingDown,
  TrendingFlat,
  BusinessCenter,
  AccountBalance,
  LocalGasStation,
  Computer,
  LocalHospital,
  ShoppingCart,
} from '@mui/icons-material';
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Treemap,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';

interface MarketOverviewProps {
  height?: number;
}

interface SectorData {
  name: string;
  change: number;
  value: number;
  marketCap: number;
  icon: React.ReactNode;
  color: string;
  stocks: Array<{
    symbol: string;
    name: string;
    change: number;
    marketCap: number;
  }>;
}

interface IndexData {
  name: string;
  value: number;
  change: number;
  changePercent: number;
}

const MarketOverview: React.FC<MarketOverviewProps> = ({ height = 500 }) => {
  const theme = useTheme();
  const [selectedTab, setSelectedTab] = useState(0);

  // Mock data - in real app, this would come from API
  const [indices] = useState<IndexData[]>([
    { name: 'NIFTY 50', value: 19567.85, change: 123.45, changePercent: 0.63 },
    { name: 'SENSEX', value: 65842.30, change: 245.67, changePercent: 0.37 },
    { name: 'NIFTY BANK', value: 44235.70, change: -156.23, changePercent: -0.35 },
    { name: 'NIFTY IT', value: 28945.15, change: 89.12, changePercent: 0.31 },
    { name: 'NIFTY AUTO', value: 15632.40, change: 78.90, changePercent: 0.51 },
  ]);

  const [sectors] = useState<SectorData[]>([
    {
      name: 'Banking',
      change: 1.2,
      value: 35.4,
      marketCap: 12500000000000,
      icon: <AccountBalance />,
      color: '#1976d2',
      stocks: [
        { symbol: 'HDFC', name: 'HDFC Bank', change: 1.5, marketCap: 850000000000 },
        { symbol: 'ICICI', name: 'ICICI Bank', change: 0.8, marketCap: 720000000000 },
        { symbol: 'SBI', name: 'State Bank of India', change: 2.1, marketCap: 450000000000 },
      ],
    },
    {
      name: 'IT Services',
      change: 0.8,
      value: 28.7,
      marketCap: 9800000000000,
      icon: <Computer />,
      color: '#388e3c',
      stocks: [
        { symbol: 'TCS', name: 'Tata Consultancy Services', change: 0.9, marketCap: 1200000000000 },
        { symbol: 'INFY', name: 'Infosys', change: 0.6, marketCap: 680000000000 },
        { symbol: 'WIPRO', name: 'Wipro', change: 1.2, marketCap: 340000000000 },
      ],
    },
    {
      name: 'Oil & Gas',
      change: -0.5,
      value: 15.8,
      marketCap: 5400000000000,
      icon: <LocalGasStation />,
      color: '#f57c00',
      stocks: [
        { symbol: 'RELIANCE', name: 'Reliance Industries', change: -0.3, marketCap: 1500000000000 },
        { symbol: 'ONGC', name: 'Oil & Natural Gas Corporation', change: -0.8, marketCap: 180000000000 },
        { symbol: 'IOC', name: 'Indian Oil Corporation', change: -0.2, marketCap: 120000000000 },
      ],
    },
    {
      name: 'Healthcare',
      change: 2.1,
      value: 8.3,
      marketCap: 2800000000000,
      icon: <LocalHospital />,
      color: '#7b1fa2',
      stocks: [
        { symbol: 'SUNPHARMA', name: 'Sun Pharmaceutical', change: 2.5, marketCap: 420000000000 },
        { symbol: 'DRREDDY', name: 'Dr. Reddys Laboratories', change: 1.8, marketCap: 110000000000 },
        { symbol: 'CIPLA', name: 'Cipla', change: 1.9, marketCap: 95000000000 },
      ],
    },
    {
      name: 'Consumer',
      change: 1.5,
      value: 11.8,
      marketCap: 4200000000000,
      icon: <ShoppingCart />,
      color: '#c2185b',
      stocks: [
        { symbol: 'HUL', name: 'Hindustan Unilever', change: 1.2, marketCap: 560000000000 },
        { symbol: 'ITC', name: 'ITC', change: 1.8, marketCap: 320000000000 },
        { symbol: 'NESTLEIND', name: 'Nestle India', change: 0.9, marketCap: 210000000000 },
      ],
    },
  ]);

  const formatCurrency = (value: number, compact = true) => {
    if (compact) {
      if (value >= 1000000000000) {
        return `₹${(value / 1000000000000).toFixed(1)}T`;
      } else if (value >= 10000000000) {
        return `₹${(value / 10000000000).toFixed(1)}K Cr`;
      } else if (value >= 10000000) {
        return `₹${(value / 10000000).toFixed(1)}Cr`;
      }
    }
    return `₹${value.toLocaleString('en-IN')}`;
  };

  const formatPercentage = (value: number) => {
    return `${value >= 0 ? '+' : ''}${value.toFixed(2)}%`;
  };

  const getChangeIcon = (change: number) => {
    if (change > 0) return <TrendingUp sx={{ fontSize: 16, color: 'success.main' }} />;
    if (change < 0) return <TrendingDown sx={{ fontSize: 16, color: 'error.main' }} />;
    return <TrendingFlat sx={{ fontSize: 16, color: 'text.secondary' }} />;
  };

  const getChangeColor = (change: number) => {
    if (change > 0) return 'success.main';
    if (change < 0) return 'error.main';
    return 'text.secondary';
  };

  // Prepare data for charts
  const sectorPieData = sectors.map(sector => ({
    name: sector.name,
    value: sector.value,
    change: sector.change,
    color: sector.color,
  }));

  const sectorBarData = sectors.map(sector => ({
    name: sector.name.split(' ')[0], // Shorten names for chart
    change: sector.change,
    marketCap: sector.marketCap / 1000000000000, // Convert to trillions
  }));

  const treemapData = sectors.map(sector => ({
    name: sector.name,
    size: sector.marketCap,
    change: sector.change,
    color: sector.color,
  }));

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <Paper sx={{ p: 1.5, minWidth: 200 }}>
          <Typography variant="body2" sx={{ fontWeight: 600 }}>
            {data.name}
          </Typography>
          <Typography variant="body2" color={getChangeColor(data.change)}>
            Change: {formatPercentage(data.change)}
          </Typography>
          {data.marketCap && (
            <Typography variant="body2">
              Market Cap: {formatCurrency(data.marketCap * 1000000000000)}
            </Typography>
          )}
        </Paper>
      );
    }
    return null;
  };

  const renderContent = () => {
    switch (selectedTab) {
      case 0: // Sector Overview
        return (
          <Grid container spacing={2}>
            <Grid item xs={12} md={6}>
              <Typography variant="h6" gutterBottom>
                Sector Performance
              </Typography>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={sectorPieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={120}
                    paddingAngle={2}
                    dataKey="value"
                  >
                    {sectorPieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip content={<CustomTooltip />} />
                </PieChart>
              </ResponsiveContainer>
            </Grid>
            
            <Grid item xs={12} md={6}>
              <Typography variant="h6" gutterBottom>
                Sector Changes
              </Typography>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={sectorBarData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis tickFormatter={(value) => `${value}%`} />
                  <Tooltip content={<CustomTooltip />} />
                  <Bar dataKey="change">
                    {sectorBarData.map((entry, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={entry.change > 0 ? theme.palette.success.main : theme.palette.error.main}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </Grid>
          </Grid>
        );

      case 1: // Indices
        return (
          <Grid container spacing={2}>
            {indices.map((index) => (
              <Grid item xs={12} sm={6} md={4} key={index.name}>
                <Card>
                  <CardContent>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                      <Typography variant="h6" component="div">
                        {index.name}
                      </Typography>
                      {getChangeIcon(index.change)}
                    </Box>
                    
                    <Typography variant="h5" sx={{ fontWeight: 600, mb: 1 }}>
                      {index.value.toLocaleString('en-IN')}
                    </Typography>
                    
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Typography variant="body2" color={getChangeColor(index.change)}>
                        {formatPercentage(index.changePercent)}
                      </Typography>
                      <Typography variant="body2" color={getChangeColor(index.change)}>
                        ({index.change >= 0 ? '+' : ''}{index.change.toFixed(2)})
                      </Typography>
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        );

      case 2: // Top Stocks
        return (
          <Grid container spacing={2}>
            {sectors.map((sector) => (
              <Grid item xs={12} md={6} key={sector.name}>
                <Card>
                  <CardContent>
                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                      <Box sx={{ color: sector.color, mr: 1 }}>
                        {sector.icon}
                      </Box>
                      <Typography variant="h6">
                        {sector.name}
                      </Typography>
                      <Chip
                        label={formatPercentage(sector.change)}
                        size="small"
                        color={sector.change >= 0 ? 'success' : 'error'}
                        sx={{ ml: 'auto' }}
                      />
                    </Box>
                    
                    <List dense>
                      {sector.stocks.map((stock) => (
                        <ListItem key={stock.symbol} sx={{ px: 0 }}>
                          <ListItemText
                            primary={
                              <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                                <Typography variant="body2" sx={{ fontWeight: 500 }}>
                                  {stock.symbol}
                                </Typography>
                                <Typography variant="body2" color={getChangeColor(stock.change)}>
                                  {formatPercentage(stock.change)}
                                </Typography>
                              </Box>
                            }
                            secondary={
                              <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                                <Typography variant="caption" color="text.secondary">
                                  {stock.name}
                                </Typography>
                                <Typography variant="caption" color="text.secondary">
                                  {formatCurrency(stock.marketCap)}
                                </Typography>
                              </Box>
                            }
                          />
                        </ListItem>
                      ))}
                    </List>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        );

      default:
        return null;
    }
  };

  return (
    <Paper sx={{ p: 2 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
        <Typography variant="h6">Market Overview</Typography>
        
        {/* Market Status */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Chip
            icon={<BusinessCenter />}
            label="Market Open"
            color="success"
            size="small"
            variant="outlined"
          />
          <Typography variant="caption" color="text.secondary">
            NSE • 15:45 IST
          </Typography>
        </Box>
      </Box>

      {/* Tabs */}
      <Tabs
        value={selectedTab}
        onChange={(_, newValue) => setSelectedTab(newValue)}
        sx={{ borderBottom: 1, borderColor: 'divider', mb: 2 }}
      >
        <Tab label="Sectors" />
        <Tab label="Indices" />
        <Tab label="Top Stocks" />
      </Tabs>

      {/* Content */}
      <Box sx={{ minHeight: height - 100 }}>
        {renderContent()}
      </Box>
    </Paper>
  );
};

export default MarketOverview;
