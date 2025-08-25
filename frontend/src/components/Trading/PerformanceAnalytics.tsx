import React, { useState, useEffect } from 'react';
import {
  Card,
  CardHeader,
  CardContent,
  Grid,
  Box,
  Typography,
  Tabs,
  Tab,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  useTheme,
  IconButton,
  Tooltip
} from '@mui/material';
import {
  TrendingUp,
  TrendingDown,
  Assessment,
  Timeline,
  Download,
  Refresh
} from '@mui/icons-material';
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
  Legend,
  ResponsiveContainer
} from 'recharts';
import { PortfolioSummary, PerformanceMetrics } from '../../types';
import { apiService } from '../../services/api';
import { formatCurrency, formatPercentage, formatNumber } from '../../utils';

interface PerformanceAnalyticsProps {
  accountId: string;
}

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

interface PerformanceData {
  date: string;
  portfolio_value: number;
  daily_return: number;
  cumulative_return: number;
  benchmark_return: number;
}

interface SectorAllocation {
  sector: string;
  value: number;
  percentage: number;
  color: string;
}

interface TopPerformer {
  symbol: string;
  company_name: string;
  return_percent: number;
  return_amount: number;
  weight: number;
}

const TabPanel: React.FC<TabPanelProps> = ({ children, value, index, ...other }) => {
  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`performance-tabpanel-${index}`}
      aria-labelledby={`performance-tab-${index}`}
      {...other}
    >
      {value === index && <Box>{children}</Box>}
    </div>
  );
};

const PerformanceAnalytics: React.FC<PerformanceAnalyticsProps> = ({ accountId }) => {
  const theme = useTheme();
  const [activeTab, setActiveTab] = useState(0);
  const [timeRange, setTimeRange] = useState('1M');
  const [loading, setLoading] = useState(true);
  const [portfolioSummary, setPortfolioSummary] = useState<PortfolioSummary | null>(null);
  const [performanceMetrics, setPerformanceMetrics] = useState<PerformanceMetrics | null>(null);
  const [performanceData, setPerformanceData] = useState<PerformanceData[]>([]);
  const [sectorAllocation, setSectorAllocation] = useState<SectorAllocation[]>([]);
  const [topPerformers, setTopPerformers] = useState<TopPerformer[]>([]);

  useEffect(() => {
    fetchAnalyticsData();
  }, [accountId, timeRange]);

  const fetchAnalyticsData = async () => {
    try {
      setLoading(true);
      
      // Mock data for performance analytics
      const mockPortfolioSummary: PortfolioSummary = {
        account_id: accountId,
        total_value: 376780,
        cash_balance: 50000,
        invested_value: 326780,
        market_value: 376780,
        total_pnl: 26780,
        total_pnl_percent: 7.64,
        day_pnl: 2850,
        day_pnl_percent: 0.76,
        unrealized_pnl: 24780,
        realized_pnl: 2000,
        buying_power: 75000,
        margin_used: 0,
        positions_count: 3,
        last_updated: new Date().toISOString()
      };

      const mockPerformanceMetrics: PerformanceMetrics = {
        total_return: 26780,
        total_return_percent: 7.64,
        annualized_return: 15.28,
        volatility: 18.45,
        sharpe_ratio: 0.83,
        max_drawdown: -8.2,
        max_drawdown_percent: -8.2,
        win_rate: 68.5,
        profit_factor: 1.85,
        best_trade: 8500,
        worst_trade: -5200,
        avg_winning_trade: 4250,
        avg_losing_trade: -2300,
        total_trades: 27,
        winning_trades: 18,
        losing_trades: 9,
        last_updated: new Date().toISOString()
      };

      const mockPerformanceData: PerformanceData[] = Array.from({ length: 30 }, (_, i) => {
        const date = new Date();
        date.setDate(date.getDate() - (29 - i));
        const baseValue = 350000;
        const trend = i * 900; // Upward trend
        const volatility = (Math.random() - 0.5) * 5000; // Random volatility
        const portfolioValue = baseValue + trend + volatility;
        const dailyReturn = i === 0 ? 0 : ((portfolioValue / (baseValue + (i - 1) * 900)) - 1) * 100;
        const cumulativeReturn = ((portfolioValue / baseValue) - 1) * 100;
        const benchmarkReturn = i * 0.5 + (Math.random() - 0.5) * 2; // NIFTY mock

        return {
          date: date.toISOString().split('T')[0],
          portfolio_value: portfolioValue,
          daily_return: dailyReturn,
          cumulative_return: cumulativeReturn,
          benchmark_return: benchmarkReturn
        };
      });

      const mockSectorAllocation: SectorAllocation[] = [
        { sector: 'Banking', value: 161275, percentage: 42.8, color: theme.palette.primary.main },
        { sector: 'IT', value: 91145, percentage: 24.2, color: theme.palette.secondary.main },
        { sector: 'Energy', value: 124360, percentage: 33.0, color: theme.palette.warning.main }
      ];

      const mockTopPerformers: TopPerformer[] = [
        { symbol: 'RELIANCE', company_name: 'Reliance Industries', return_percent: 1.49, return_amount: 1822.50, weight: 33.0 },
        { symbol: 'HDFC', company_name: 'HDFC Bank', return_percent: 1.10, return_amount: 1750, weight: 42.8 },
        { symbol: 'TCS', company_name: 'TCS', return_percent: -0.94, return_amount: -867.50, weight: 24.2 }
      ];

      setPortfolioSummary(mockPortfolioSummary);
      setPerformanceMetrics(mockPerformanceMetrics);
      setPerformanceData(mockPerformanceData);
      setSectorAllocation(mockSectorAllocation);
      setTopPerformers(mockTopPerformers);
      
    } catch (error) {
      console.error('Error fetching analytics data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setActiveTab(newValue);
  };

  const getPnLColor = (value: number) => {
    if (value > 0) return theme.palette.success.main;
    if (value < 0) return theme.palette.error.main;
    return theme.palette.text.secondary;
  };

  const renderOverviewTab = () => (
    <Grid container spacing={3}>
      {/* Key Metrics Cards */}
      <Grid item xs={12}>
        <Grid container spacing={2}>
          <Grid item xs={6} md={3}>
            <Paper sx={{ p: 2, textAlign: 'center' }}>
              <Typography variant="body2" color="text.secondary">Total Return</Typography>
              <Typography variant="h5" color={getPnLColor(performanceMetrics?.total_return || 0)}>
                {formatPercentage(performanceMetrics?.total_return_percent || 0)}
              </Typography>
              <Typography variant="body2" color={getPnLColor(performanceMetrics?.total_return || 0)}>
                {formatCurrency(performanceMetrics?.total_return || 0)}
              </Typography>
            </Paper>
          </Grid>
          <Grid item xs={6} md={3}>
            <Paper sx={{ p: 2, textAlign: 'center' }}>
              <Typography variant="body2" color="text.secondary">Annualized Return</Typography>
              <Typography variant="h5" color="primary">
                {formatPercentage(performanceMetrics?.annualized_return || 0)}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                vs {formatPercentage(12.5)} benchmark
              </Typography>
            </Paper>
          </Grid>
          <Grid item xs={6} md={3}>
            <Paper sx={{ p: 2, textAlign: 'center' }}>
              <Typography variant="body2" color="text.secondary">Sharpe Ratio</Typography>
              <Typography variant="h5" color="info.main">
                {formatNumber(performanceMetrics?.sharpe_ratio || 0, 2)}
              </Typography>
              <Typography variant="body2" color="text.secondary">Risk-adjusted return</Typography>
            </Paper>
          </Grid>
          <Grid item xs={6} md={3}>
            <Paper sx={{ p: 2, textAlign: 'center' }}>
              <Typography variant="body2" color="text.secondary">Max Drawdown</Typography>
              <Typography variant="h5" color="error">
                {formatPercentage(performanceMetrics?.max_drawdown || 0)}
              </Typography>
              <Typography variant="body2" color="text.secondary">Worst decline</Typography>
            </Paper>
          </Grid>
        </Grid>
      </Grid>

      {/* Portfolio Value Chart */}
      <Grid item xs={12} md={8}>
        <Card>
          <CardHeader 
            title="Portfolio Performance"
            action={
              <FormControl size="small" sx={{ minWidth: 120 }}>
                <InputLabel>Time Range</InputLabel>
                <Select
                  value={timeRange}
                  label="Time Range"
                  onChange={(e) => setTimeRange(e.target.value)}
                >
                  <MenuItem value="1W">1 Week</MenuItem>
                  <MenuItem value="1M">1 Month</MenuItem>
                  <MenuItem value="3M">3 Months</MenuItem>
                  <MenuItem value="6M">6 Months</MenuItem>
                  <MenuItem value="1Y">1 Year</MenuItem>
                </Select>
              </FormControl>
            }
          />
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={performanceData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis 
                  dataKey="date" 
                  tickFormatter={(value) => new Date(value).toLocaleDateString()}
                />
                <YAxis tickFormatter={(value) => formatCurrency(value, 'INR', true)} />
                <RechartsTooltip 
                  labelFormatter={(value) => new Date(value).toLocaleDateString()}
                  formatter={(value: number) => [formatCurrency(value), 'Portfolio Value']}
                />
                <Area 
                  type="monotone" 
                  dataKey="portfolio_value" 
                  stroke={theme.palette.primary.main}
                  fill={theme.palette.primary.light}
                  fillOpacity={0.3}
                />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </Grid>

      {/* Sector Allocation */}
      <Grid item xs={12} md={4}>
        <Card>
          <CardHeader title="Sector Allocation" />
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={sectorAllocation}
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                  label={({ sector, percentage }) => `${sector} ${formatPercentage(percentage)}`}
                >
                  {sectorAllocation.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <RechartsTooltip 
                  formatter={(value: number) => [formatCurrency(value), 'Value']}
                />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </Grid>
    </Grid>
  );

  const renderPerformanceTab = () => (
    <Grid container spacing={3}>
      {/* Performance Metrics */}
      <Grid item xs={12} md={6}>
        <Card>
          <CardHeader title="Risk Metrics" />
          <CardContent>
            <TableContainer>
              <Table size="small">
                <TableBody>
                  <TableRow>
                    <TableCell>Volatility</TableCell>
                    <TableCell align="right">{formatPercentage(performanceMetrics?.volatility || 0)}</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>Max Drawdown</TableCell>
                    <TableCell align="right">{formatPercentage(performanceMetrics?.max_drawdown_percent || 0)}</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>Win Rate</TableCell>
                    <TableCell align="right">{formatPercentage(performanceMetrics?.win_rate || 0)}</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>Profit Factor</TableCell>
                    <TableCell align="right">{formatNumber(performanceMetrics?.profit_factor || 0, 2)}</TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </TableContainer>
          </CardContent>
        </Card>
      </Grid>

      {/* Trading Statistics */}
      <Grid item xs={12} md={6}>
        <Card>
          <CardHeader title="Trading Statistics" />
          <CardContent>
            <TableContainer>
              <Table size="small">
                <TableBody>
                  <TableRow>
                    <TableCell>Total Trades</TableCell>
                    <TableCell align="right">{performanceMetrics?.total_trades || 0}</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>Winning Trades</TableCell>
                    <TableCell align="right" sx={{ color: 'success.main' }}>
                      {performanceMetrics?.winning_trades || 0}
                    </TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>Losing Trades</TableCell>
                    <TableCell align="right" sx={{ color: 'error.main' }}>
                      {performanceMetrics?.losing_trades || 0}
                    </TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>Average Win</TableCell>
                    <TableCell align="right">{formatCurrency(performanceMetrics?.avg_winning_trade || 0)}</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>Average Loss</TableCell>
                    <TableCell align="right">{formatCurrency(performanceMetrics?.avg_losing_trade || 0)}</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>Best Trade</TableCell>
                    <TableCell align="right" sx={{ color: 'success.main' }}>
                      {formatCurrency(performanceMetrics?.best_trade || 0)}
                    </TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>Worst Trade</TableCell>
                    <TableCell align="right" sx={{ color: 'error.main' }}>
                      {formatCurrency(performanceMetrics?.worst_trade || 0)}
                    </TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </TableContainer>
          </CardContent>
        </Card>
      </Grid>

      {/* Returns vs Benchmark Chart */}
      <Grid item xs={12}>
        <Card>
          <CardHeader title="Returns vs Benchmark (NIFTY 50)" />
          <CardContent>
            <ResponsiveContainer width="100%" height={400}>
              <LineChart data={performanceData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis 
                  dataKey="date" 
                  tickFormatter={(value) => new Date(value).toLocaleDateString()}
                />
                <YAxis tickFormatter={(value) => formatPercentage(value)} />
                <RechartsTooltip 
                  labelFormatter={(value) => new Date(value).toLocaleDateString()}
                  formatter={(value: number, name: string) => [
                    formatPercentage(value), 
                    name === 'cumulative_return' ? 'Portfolio' : 'NIFTY 50'
                  ]}
                />
                <Legend />
                <Line 
                  type="monotone" 
                  dataKey="cumulative_return" 
                  stroke={theme.palette.primary.main}
                  strokeWidth={2}
                  name="Portfolio"
                />
                <Line 
                  type="monotone" 
                  dataKey="benchmark_return" 
                  stroke={theme.palette.secondary.main}
                  strokeWidth={2}
                  strokeDasharray="5 5"
                  name="NIFTY 50"
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </Grid>
    </Grid>
  );

  const renderHoldingsTab = () => (
    <Grid container spacing={3}>
      {/* Top Performers */}
      <Grid item xs={12}>
        <Card>
          <CardHeader 
            title="Top Performers"
            action={
              <Tooltip title="Export Report">
                <IconButton size="small">
                  <Download />
                </IconButton>
              </Tooltip>
            }
          />
          <CardContent>
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Symbol</TableCell>
                    <TableCell>Company</TableCell>
                    <TableCell align="right">Return %</TableCell>
                    <TableCell align="right">Return Amount</TableCell>
                    <TableCell align="right">Weight</TableCell>
                    <TableCell align="center">Performance</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {topPerformers.map((performer) => (
                    <TableRow key={performer.symbol} hover>
                      <TableCell>
                        <Typography variant="body2" fontWeight="bold">
                          {performer.symbol}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2">
                          {performer.company_name}
                        </Typography>
                      </TableCell>
                      <TableCell align="right">
                        <Typography 
                          variant="body2" 
                          color={getPnLColor(performer.return_percent)}
                          fontWeight="bold"
                        >
                          {formatPercentage(performer.return_percent)}
                        </Typography>
                      </TableCell>
                      <TableCell align="right">
                        <Typography 
                          variant="body2" 
                          color={getPnLColor(performer.return_amount)}
                        >
                          {formatCurrency(performer.return_amount)}
                        </Typography>
                      </TableCell>
                      <TableCell align="right">
                        <Typography variant="body2">
                          {formatPercentage(performer.weight)}
                        </Typography>
                      </TableCell>
                      <TableCell align="center">
                        <Chip
                          icon={performer.return_percent > 0 ? <TrendingUp /> : <TrendingDown />}
                          label={performer.return_percent > 0 ? 'Outperforming' : 'Underperforming'}
                          color={performer.return_percent > 0 ? 'success' : 'error'}
                          size="small"
                          variant="outlined"
                        />
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </CardContent>
        </Card>
      </Grid>
    </Grid>
  );

  return (
    <Box>
      {/* Header */}
      <Box display="flex" alignItems="center" justifyContent="between" mb={3}>
        <Box display="flex" alignItems="center" gap={1}>
          <Assessment color="primary" />
          <Typography variant="h5">Performance Analytics</Typography>
        </Box>
        <Box display="flex" gap={1}>
          <Tooltip title="Refresh Data">
            <IconButton onClick={fetchAnalyticsData} disabled={loading}>
              <Refresh />
            </IconButton>
          </Tooltip>
          <Tooltip title="Export Report">
            <IconButton>
              <Download />
            </IconButton>
          </Tooltip>
        </Box>
      </Box>

      {/* Tabs */}
      <Card>
        <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
          <Tabs value={activeTab} onChange={handleTabChange}>
            <Tab label="Overview" />
            <Tab label="Performance" />
            <Tab label="Holdings" />
          </Tabs>
        </Box>
        <CardContent>
          <TabPanel value={activeTab} index={0}>
            {renderOverviewTab()}
          </TabPanel>
          <TabPanel value={activeTab} index={1}>
            {renderPerformanceTab()}
          </TabPanel>
          <TabPanel value={activeTab} index={2}>
            {renderHoldingsTab()}
          </TabPanel>
        </CardContent>
      </Card>
    </Box>
  );
};

export default PerformanceAnalytics;
