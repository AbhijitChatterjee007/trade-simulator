import React, { useState, useEffect } from 'react';
import {
  Box,
  Paper,
  Typography,
  Tabs,
  Tab,
  Grid,
  Card,
  CardContent,
  Chip,
  useTheme,
} from '@mui/material';
import {
  ComposedChart,
  Line,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
} from 'recharts';
import { TrendingUp, TrendingDown, Timeline } from '@mui/icons-material';
import { apiService } from '../../services/api';

interface PerformanceChartProps {
  accountId: string;
  height?: number;
}

interface PerformanceData {
  date: string;
  portfolio_value: number;
  cash_balance: number;
  invested_value: number;
  total_return: number;
  total_return_percent: number;
  day_pnl: number;
  benchmark_value?: number;
  drawdown?: number;
}

const PerformanceChart: React.FC<PerformanceChartProps> = ({
  accountId,
  height = 400,
}) => {
  const theme = useTheme();
  const [selectedTab, setSelectedTab] = useState(0);
  const [performanceData, setPerformanceData] = useState<PerformanceData[]>([]);
  const [loading, setLoading] = useState(true);
  const [period, setPeriod] = useState('1M');

  const periods = [
    { key: '1W', label: '1W' },
    { key: '1M', label: '1M' },
    { key: '3M', label: '3M' },
    { key: '6M', label: '6M' },
    { key: '1Y', label: '1Y' },
    { key: 'ALL', label: 'All' },
  ];

  useEffect(() => {
    fetchPerformanceData();
  }, [accountId, period]);

  const fetchPerformanceData = async () => {
    try {
      setLoading(true);
      const data = await apiService.getPortfolioAnalytics(accountId, period);
      
      // Transform data for chart
      const chartData: PerformanceData[] = data.timestamps.map((timestamp: string, index: number) => ({
        date: new Date(timestamp).toLocaleDateString('en-IN', { 
          month: 'short', 
          day: 'numeric' 
        }),
        portfolio_value: data.returns[index] || 0,
        total_return: ((data.returns[index] || 0) - (data.returns[0] || 0)),
        total_return_percent: data.returns[index] ? 
          (((data.returns[index] - data.returns[0]) / data.returns[0]) * 100) : 0,
        benchmark_value: data.benchmark_returns?.[index] || 0,
        drawdown: data.drawdown?.[index] || 0,
        cash_balance: 50000, // Mock data
        invested_value: data.returns[index] - 50000,
        day_pnl: index > 0 ? (data.returns[index] - data.returns[index - 1]) : 0,
      }));

      setPerformanceData(chartData);
    } catch (error) {
      console.error('Failed to fetch performance data:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (value: number) => {
    if (Math.abs(value) >= 10000000) {
      return `₹${(value / 10000000).toFixed(1)}Cr`;
    } else if (Math.abs(value) >= 100000) {
      return `₹${(value / 100000).toFixed(1)}L`;
    } else if (Math.abs(value) >= 1000) {
      return `₹${(value / 1000).toFixed(1)}K`;
    }
    return `₹${value.toFixed(0)}`;
  };

  const formatPercentage = (value: number) => {
    return `${value >= 0 ? '+' : ''}${value.toFixed(2)}%`;
  };

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <Paper sx={{ p: 2, minWidth: 250 }}>
          <Typography variant="body2" sx={{ fontWeight: 600, mb: 1 }}>
            {label}
          </Typography>
          {payload.map((entry: any, index: number) => (
            <Typography
              key={index}
              variant="body2"
              sx={{ color: entry.color, display: 'flex', justifyContent: 'space-between' }}
            >
              <span>{entry.name}:</span>
              <span>
                {entry.dataKey.includes('percent') 
                  ? formatPercentage(entry.value)
                  : formatCurrency(entry.value)
                }
              </span>
            </Typography>
          ))}
        </Paper>
      );
    }
    return null;
  };

  const renderChart = () => {
    switch (selectedTab) {
      case 0: // Portfolio Value
        return (
          <ComposedChart data={performanceData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
            <defs>
              <linearGradient id="colorPortfolio" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={theme.palette.primary.main} stopOpacity={0.8} />
                <stop offset="95%" stopColor={theme.palette.primary.main} stopOpacity={0.1} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke={theme.palette.divider} />
            <XAxis dataKey="date" stroke={theme.palette.text.secondary} />
            <YAxis stroke={theme.palette.text.secondary} tickFormatter={formatCurrency} />
            <Tooltip content={<CustomTooltip />} />
            <Area
              type="monotone"
              dataKey="portfolio_value"
              stroke={theme.palette.primary.main}
              fillOpacity={1}
              fill="url(#colorPortfolio)"
              name="Portfolio Value"
            />
            {performanceData.some(d => d.benchmark_value) && (
              <Line
                type="monotone"
                dataKey="benchmark_value"
                stroke={theme.palette.secondary.main}
                strokeWidth={2}
                dot={false}
                name="Benchmark"
              />
            )}
          </ComposedChart>
        );

      case 1: // Returns
        return (
          <ComposedChart data={performanceData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke={theme.palette.divider} />
            <XAxis dataKey="date" stroke={theme.palette.text.secondary} />
            <YAxis stroke={theme.palette.text.secondary} tickFormatter={formatPercentage} />
            <Tooltip content={<CustomTooltip />} />
            <ReferenceLine y={0} stroke={theme.palette.divider} strokeDasharray="2 2" />
            <Area
              type="monotone"
              dataKey="total_return_percent"
              stroke={theme.palette.success.main}
              fill={theme.palette.success.main}
              fillOpacity={0.3}
              name="Total Return %"
            />
          </ComposedChart>
        );

      case 2: // Drawdown
        return (
          <ComposedChart data={performanceData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke={theme.palette.divider} />
            <XAxis dataKey="date" stroke={theme.palette.text.secondary} />
            <YAxis stroke={theme.palette.text.secondary} tickFormatter={formatPercentage} />
            <Tooltip content={<CustomTooltip />} />
            <Area
              type="monotone"
              dataKey="drawdown"
              stroke={theme.palette.error.main}
              fill={theme.palette.error.main}
              fillOpacity={0.3}
              name="Drawdown %"
            />
          </ComposedChart>
        );

      default:
        return (
          <ComposedChart data={performanceData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke={theme.palette.divider} />
            <XAxis dataKey="date" stroke={theme.palette.text.secondary} />
            <YAxis stroke={theme.palette.text.secondary} />
            <Tooltip content={<CustomTooltip />} />
          </ComposedChart>
        );
    }
  };

  const currentData = performanceData[performanceData.length - 1];
  const firstData = performanceData[0];

  return (
    <Paper sx={{ p: 2 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
        <Typography variant="h6">Portfolio Performance</Typography>
        
        <Box sx={{ display: 'flex', gap: 1 }}>
          {periods.map((p) => (
            <Chip
              key={p.key}
              label={p.label}
              size="small"
              color={period === p.key ? 'primary' : 'default'}
              onClick={() => setPeriod(p.key)}
              variant={period === p.key ? 'filled' : 'outlined'}
            />
          ))}
        </Box>
      </Box>

      {/* Summary Stats */}
      {currentData && firstData && (
        <Grid container spacing={2} sx={{ mb: 3 }}>
          <Grid item xs={3}>
            <Card variant="outlined">
              <CardContent sx={{ p: 1.5, '&:last-child': { pb: 1.5 } }}>
                <Typography variant="body2" color="text.secondary">
                  Current Value
                </Typography>
                <Typography variant="h6">
                  {formatCurrency(currentData.portfolio_value)}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          
          <Grid item xs={3}>
            <Card variant="outlined">
              <CardContent sx={{ p: 1.5, '&:last-child': { pb: 1.5 } }}>
                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                  {currentData.total_return >= 0 ? (
                    <TrendingUp sx={{ color: 'success.main', fontSize: 16, mr: 0.5 }} />
                  ) : (
                    <TrendingDown sx={{ color: 'error.main', fontSize: 16, mr: 0.5 }} />
                  )}
                  <Typography variant="body2" color="text.secondary">
                    Total Return
                  </Typography>
                </Box>
                <Typography 
                  variant="h6" 
                  color={currentData.total_return >= 0 ? 'success.main' : 'error.main'}
                >
                  {formatPercentage(currentData.total_return_percent)}
                </Typography>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={3}>
            <Card variant="outlined">
              <CardContent sx={{ p: 1.5, '&:last-child': { pb: 1.5 } }}>
                <Typography variant="body2" color="text.secondary">
                  Day P&L
                </Typography>
                <Typography 
                  variant="h6"
                  color={currentData.day_pnl >= 0 ? 'success.main' : 'error.main'}
                >
                  {formatCurrency(currentData.day_pnl)}
                </Typography>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={3}>
            <Card variant="outlined">
              <CardContent sx={{ p: 1.5, '&:last-child': { pb: 1.5 } }}>
                <Typography variant="body2" color="text.secondary">
                  Max Drawdown
                </Typography>
                <Typography variant="h6" color="error.main">
                  {formatPercentage(Math.min(...performanceData.map(d => d.drawdown || 0)))}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      )}

      {/* Chart Tabs */}
      <Tabs
        value={selectedTab}
        onChange={(_, newValue) => setSelectedTab(newValue)}
        sx={{ borderBottom: 1, borderColor: 'divider', mb: 2 }}
      >
        <Tab label="Portfolio Value" />
        <Tab label="Returns %" />
        <Tab label="Drawdown" />
      </Tabs>

      {/* Chart */}
      <Box sx={{ width: '100%', height }}>
        <ResponsiveContainer>
          {renderChart()}
        </ResponsiveContainer>
      </Box>
    </Paper>
  );
};

export default PerformanceChart;
