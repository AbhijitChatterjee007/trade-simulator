import React, { useState, useEffect } from 'react';
import {
  Grid,
  Paper,
  Typography,
  Box,
  Card,
  CardContent,
  IconButton,
  Tooltip,
  CircularProgress,
  Alert,
  Chip,
  useTheme,
  alpha,
} from '@mui/material';
import {
  TrendingUp,
  TrendingDown,
  AccountBalance,
  ShowChart,
  Refresh,
  Timeline,
  Assessment,
  MonetizationOn,
} from '@mui/icons-material';
import { 
  usePortfolioSummary, 
  usePerformanceMetrics,
  useRealTimeUpdates,
  useLocalStorage 
} from '../../hooks';
import { TradingChart, PerformanceChart, SimpleChart, MarketOverview } from '../Charts';
import type { PortfolioSummary, PerformanceMetrics } from '../../types';

// Mock account ID for demo purposes
const DEMO_ACCOUNT_ID = '86e78acd-847b-4cec-a9f2-562e0b2895d5';

interface MetricCardProps {
  title: string;
  value: string;
  change?: string;
  changePercent?: string;
  icon: React.ReactNode;
  positive?: boolean;
  loading?: boolean;
}

const MetricCard: React.FC<MetricCardProps> = ({
  title,
  value,
  change,
  changePercent,
  icon,
  positive,
  loading = false,
}) => {
  const theme = useTheme();
  
  if (loading) {
    return (
      <Card sx={{ height: '100%' }}>
        <CardContent sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 120 }}>
          <CircularProgress size={24} />
        </CardContent>
      </Card>
    );
  }

  const changeColor = positive === undefined ? 'text.secondary' : 
    positive ? 'success.main' : 'error.main';
  
  const changeIcon = positive === undefined ? null :
    positive ? <TrendingUp sx={{ fontSize: 16, ml: 0.5 }} /> : 
    <TrendingDown sx={{ fontSize: 16, ml: 0.5 }} />;

  return (
    <Card 
      sx={{ 
        height: '100%',
        transition: 'all 0.2s ease-in-out',
        '&:hover': {
          transform: 'translateY(-2px)',
          boxShadow: theme.shadows[4],
        }
      }}
    >
      <CardContent>
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: 40,
              height: 40,
              borderRadius: 1,
              bgcolor: alpha(theme.palette.primary.main, 0.1),
              color: 'primary.main',
              mr: 1,
            }}
          >
            {icon}
          </Box>
          <Typography variant="body2" color="text.secondary" sx={{ fontSize: '0.875rem' }}>
            {title}
          </Typography>
        </Box>
        
        <Typography variant="h6" component="div" sx={{ fontWeight: 600, mb: 0.5 }}>
          {value}
        </Typography>
        
        {(change || changePercent) && (
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <Typography variant="body2" color={changeColor} sx={{ display: 'flex', alignItems: 'center' }}>
              {change}
              {changePercent && ` (${changePercent})`}
              {changeIcon}
            </Typography>
          </Box>
        )}
      </CardContent>
    </Card>
  );
};

const Dashboard: React.FC = () => {
  const theme = useTheme();
  const [selectedTimeframe, setSelectedTimeframe] = useLocalStorage('dashboard-timeframe', '1D');
  const [refreshInterval, setRefreshInterval] = useState<number>(30000); // 30 seconds

  // Data hooks
  const { 
    data: portfolioSummary, 
    loading: portfolioLoading, 
    error: portfolioError,
    refetch: refetchPortfolio 
  } = usePortfolioSummary(DEMO_ACCOUNT_ID);

  const { 
    data: performanceMetrics, 
    loading: metricsLoading, 
    error: metricsError,
    refetch: refetchMetrics 
  } = usePerformanceMetrics(DEMO_ACCOUNT_ID);

  // Real-time updates
  const { portfolioUpdates, connected } = useRealTimeUpdates(DEMO_ACCOUNT_ID);

  // Auto-refresh effect
  useEffect(() => {
    if (refreshInterval > 0) {
      const interval = setInterval(() => {
        refetchPortfolio();
        refetchMetrics();
      }, refreshInterval);

      return () => clearInterval(interval);
    }
  }, [refreshInterval, refetchPortfolio, refetchMetrics]);

  // Update portfolio data when real-time updates arrive
  useEffect(() => {
    if (portfolioUpdates) {
      // In a real app, you might want to merge this with the current data
      console.log('Real-time portfolio update received:', portfolioUpdates);
    }
  }, [portfolioUpdates]);

  const handleRefresh = () => {
    refetchPortfolio();
    refetchMetrics();
  };

  // Format currency values
  const formatCurrency = (amount: number = 0, compact = false): string => {
    if (amount === 0) return '₹0';
    
    const absAmount = Math.abs(amount);
    const sign = amount < 0 ? '-' : '';
    
    if (compact) {
      if (absAmount >= 10000000) {
        return `${sign}₹${(absAmount / 10000000).toFixed(1)}Cr`;
      } else if (absAmount >= 100000) {
        return `${sign}₹${(absAmount / 100000).toFixed(1)}L`;
      } else if (absAmount >= 1000) {
        return `${sign}₹${(absAmount / 1000).toFixed(1)}K`;
      }
    }
    
    return `${sign}₹${absAmount.toLocaleString('en-IN', { maximumFractionDigits: 2 })}`;
  };

  const formatPercentage = (value: number = 0): string => {
    const sign = value > 0 ? '+' : '';
    return `${sign}${value.toFixed(2)}%`;
  };

  const isPositive = (value: number = 0): boolean => value > 0;

  const loading = portfolioLoading || metricsLoading;
  const error = portfolioError || metricsError;

  if (error) {
    return (
      <Box sx={{ p: 3 }}>
        <Alert severity="error" sx={{ mb: 2 }}>
          Error loading dashboard data: {error}
        </Alert>
      </Box>
    );
  }

  return (
    <Box sx={{ p: 3 }}>
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Box>
          <Typography variant="h4" component="h1" sx={{ fontWeight: 600 }}>
            Trading Dashboard
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Real-time portfolio overview and performance metrics
          </Typography>
        </Box>
        
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Chip
            icon={connected ? <Timeline /> : undefined}
            label={connected ? 'Live' : 'Disconnected'}
            color={connected ? 'success' : 'error'}
            variant="outlined"
            size="small"
          />
          <Tooltip title="Refresh Data">
            <IconButton onClick={handleRefresh} disabled={loading}>
              <Refresh />
            </IconButton>
          </Tooltip>
        </Box>
      </Box>

      {/* Portfolio Summary Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <MetricCard
            title="Total Portfolio Value"
            value={formatCurrency(portfolioSummary?.total_value, true)}
            change={formatCurrency(portfolioSummary?.day_pnl)}
            changePercent={formatPercentage(portfolioSummary?.day_pnl_percent)}
            positive={isPositive(portfolioSummary?.day_pnl)}
            icon={<AccountBalance />}
            loading={loading}
          />
        </Grid>
        
        <Grid item xs={12} sm={6} md={3}>
          <MetricCard
            title="Cash Balance"
            value={formatCurrency(portfolioSummary?.cash_balance, true)}
            icon={<MonetizationOn />}
            loading={loading}
          />
        </Grid>
        
        <Grid item xs={12} sm={6} md={3}>
          <MetricCard
            title="Total P&L"
            value={formatCurrency(portfolioSummary?.total_pnl, true)}
            changePercent={formatPercentage(portfolioSummary?.total_pnl_percent)}
            positive={isPositive(portfolioSummary?.total_pnl)}
            icon={<ShowChart />}
            loading={loading}
          />
        </Grid>
        
        <Grid item xs={12} sm={6} md={3}>
          <MetricCard
            title="Active Positions"
            value={portfolioSummary?.positions_count?.toString() || '0'}
            icon={<Assessment />}
            loading={loading}
          />
        </Grid>
      </Grid>

      {/* Performance Metrics */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Performance Metrics
              </Typography>
              {loading ? (
                <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
                  <CircularProgress />
                </Box>
              ) : (
                <Grid container spacing={2}>
                  <Grid item xs={6}>
                    <Box sx={{ textAlign: 'center', py: 2 }}>
                      <Typography variant="h5" color={isPositive(performanceMetrics?.total_return_percent) ? 'success.main' : 'error.main'}>
                        {formatPercentage(performanceMetrics?.total_return_percent)}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        Total Return
                      </Typography>
                    </Box>
                  </Grid>
                  
                  <Grid item xs={6}>
                    <Box sx={{ textAlign: 'center', py: 2 }}>
                      <Typography variant="h5">
                        {performanceMetrics?.sharpe_ratio?.toFixed(2) || '0.00'}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        Sharpe Ratio
                      </Typography>
                    </Box>
                  </Grid>
                  
                  <Grid item xs={6}>
                    <Box sx={{ textAlign: 'center', py: 2 }}>
                      <Typography variant="h6">
                        {formatPercentage(performanceMetrics?.volatility)}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        Volatility
                      </Typography>
                    </Box>
                  </Grid>
                  
                  <Grid item xs={6}>
                    <Box sx={{ textAlign: 'center', py: 2 }}>
                      <Typography variant="h6" color="error.main">
                        {formatPercentage(performanceMetrics?.max_drawdown_percent)}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        Max Drawdown
                      </Typography>
                    </Box>
                  </Grid>
                </Grid>
              )}
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Trading Statistics
              </Typography>
              {loading ? (
                <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
                  <CircularProgress />
                </Box>
              ) : (
                <Grid container spacing={2}>
                  <Grid item xs={6}>
                    <Box sx={{ textAlign: 'center', py: 2 }}>
                      <Typography variant="h5">
                        {performanceMetrics?.total_trades?.toString() || '0'}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        Total Trades
                      </Typography>
                    </Box>
                  </Grid>
                  
                  <Grid item xs={6}>
                    <Box sx={{ textAlign: 'center', py: 2 }}>
                      <Typography variant="h5" color="success.main">
                        {formatPercentage(performanceMetrics?.win_rate)}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        Win Rate
                      </Typography>
                    </Box>
                  </Grid>
                  
                  <Grid item xs={6}>
                    <Box sx={{ textAlign: 'center', py: 2 }}>
                      <Typography variant="h6" color="success.main">
                        {formatCurrency(performanceMetrics?.best_trade, true)}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        Best Trade
                      </Typography>
                    </Box>
                  </Grid>
                  
                  <Grid item xs={6}>
                    <Box sx={{ textAlign: 'center', py: 2 }}>
                      <Typography variant="h6" color="error.main">
                        {formatCurrency(performanceMetrics?.worst_trade, true)}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        Worst Trade
                      </Typography>
                    </Box>
                  </Grid>
                </Grid>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Charts and Analytics */}
      <Grid container spacing={3}>
        <Grid item xs={12} lg={8}>
          <TradingChart 
            symbol="NIFTY50" 
            height={500}
            showToolbar={true}
            showIndicators={true}
            initialTimeframe="1D"
          />
        </Grid>
        
        <Grid item xs={12} lg={4}>
          <Grid container spacing={2}>
            <Grid item xs={12}>
              <SimpleChart
                data={[
                  { time: '09:15', value: 19500, volume: 1500000 },
                  { time: '10:00', value: 19520, volume: 1800000 },
                  { time: '11:00', value: 19480, volume: 2100000 },
                  { time: '12:00', value: 19510, volume: 1900000 },
                  { time: '13:00', value: 19535, volume: 2200000 },
                  { time: '14:00', value: 19550, volume: 2500000 },
                  { time: '15:00', value: 19545, volume: 3000000 },
                  { time: '15:30', value: 19560, volume: 2800000 },
                ]}
                type="area"
                title="Today's Performance"
                height={240}
                showVolume={false}
              />
            </Grid>
            
            <Grid item xs={12}>
              <Paper sx={{ p: 2 }}>
                <Typography variant="h6" gutterBottom>
                  Market Movers
                </Typography>
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                  {[
                    { symbol: 'RELIANCE', change: 2.3, price: 2456.75 },
                    { symbol: 'TCS', change: -1.2, price: 3234.50 },
                    { symbol: 'INFY', change: 0.8, price: 1567.25 },
                    { symbol: 'HDFC', change: 1.5, price: 1678.90 },
                  ].map((stock) => (
                    <Box 
                      key={stock.symbol}
                      sx={{ 
                        display: 'flex', 
                        justifyContent: 'space-between', 
                        alignItems: 'center',
                        py: 0.5,
                        borderBottom: '1px solid',
                        borderColor: 'divider',
                        '&:last-child': { borderBottom: 'none' }
                      }}
                    >
                      <Typography variant="body2" sx={{ fontWeight: 500 }}>
                        {stock.symbol}
                      </Typography>
                      <Box sx={{ textAlign: 'right' }}>
                        <Typography variant="body2">
                          ₹{stock.price.toLocaleString('en-IN')}
                        </Typography>
                        <Typography 
                          variant="caption" 
                          color={stock.change >= 0 ? 'success.main' : 'error.main'}
                        >
                          {stock.change >= 0 ? '+' : ''}{stock.change}%
                        </Typography>
                      </Box>
                    </Box>
                  ))}
                </Box>
              </Paper>
            </Grid>
          </Grid>
        </Grid>
      </Grid>

      {/* Portfolio Performance Chart */}
      <Grid container spacing={3} sx={{ mt: 2 }}>
        <Grid item xs={12} lg={8}>
          <PerformanceChart 
            accountId={DEMO_ACCOUNT_ID}
            height={350}
          />
        </Grid>
        
        <Grid item xs={12} lg={4}>
          <MarketOverview height={350} />
        </Grid>
      </Grid>
    </Box>
  );
};

export default Dashboard;
