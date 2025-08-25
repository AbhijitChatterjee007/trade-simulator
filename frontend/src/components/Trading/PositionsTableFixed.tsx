import React, { useState, useEffect, useCallback } from 'react';
import {
  Card,
  CardHeader,
  CardContent,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Box,
  Typography,
  Chip,
  IconButton,
  Switch,
  FormControlLabel,
  Grid,
  CircularProgress,
  Tooltip,
  TextField,
  MenuItem,
  FormControl,
  InputLabel,
  Select,
  TableSortLabel,
  useTheme
} from '@mui/material';
import {
  Refresh,
  AccountBalance,
  Timeline,
  MoreVert,
  FilterList,
  TrendingUp,
  TrendingDown
} from '@mui/icons-material';
import { PositionDetail } from '../../types';
import { apiService } from '../../services/api';
import { formatCurrency, formatNumber, formatPercentage } from '../../utils';

interface PositionsTableProps {
  accountId: string;
  onPositionSelect?: (position: PositionDetail) => void;
  refreshInterval?: number;
}

interface FilterOptions {
  showProfitable: boolean;
  showLosing: boolean;
  showZero: boolean;
  minValue: number;
  symbolFilter: string;
}

interface TotalStats {
  totalValue: number;
  totalPnL: number;
  totalPnLPercent: number;
  dayPnL: number;
  dayPnLPercent: number;
}

const PositionsTable: React.FC<PositionsTableProps> = ({
  accountId,
  onPositionSelect,
  refreshInterval = 30000
}) => {
  const theme = useTheme();
  const [positions, setPositions] = useState<PositionDetail[]>([]);
  const [loading, setLoading] = useState(true);
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const [filters, setFilters] = useState<FilterOptions>({
    showProfitable: true,
    showLosing: true,
    showZero: true,
    minValue: 0,
    symbolFilter: ''
  });

  const fetchPositions = useCallback(async () => {
    try {
      setLoading(true);
      
      // Mock data for testing (replace with actual API call)
      const mockPositions: PositionDetail[] = [
        {
          id: '1',
          account_id: 'demo',
          symbol: 'RELIANCE',
          quantity: 50,
          avg_price: 2450.75,
          market_price: 2487.20,
          current_price: 2487.20,
          market_value: 124360,
          cost_basis: 122537.5,
          unrealized_pnl: 1822.50,
          unrealized_pnl_percent: 1.49,
          realized_pnl: 0,
          day_change: 31.90,
          day_change_percent: 1.30,
          weight_percent: 45.2,
          position_type: 'long' as const,
          last_trade_price: 2487.20,
          volume: 1250000,
          high_52_week: 2856.75,
          low_52_week: 2100.25,
          first_purchase_date: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
          last_trade_date: new Date().toISOString(),
          updated_at: new Date().toISOString()
        },
        {
          id: '2',
          account_id: 'demo',
          symbol: 'TCS',
          quantity: 25,
          avg_price: 3680.50,
          market_price: 3645.80,
          current_price: 3645.80,
          market_value: 91145,
          cost_basis: 92012.5,
          unrealized_pnl: -867.50,
          unrealized_pnl_percent: -0.94,
          realized_pnl: 0,
          day_change: -46.60,
          day_change_percent: -1.26,
          weight_percent: 33.1,
          position_type: 'long' as const,
          last_trade_price: 3645.80,
          volume: 820000,
          high_52_week: 4150.30,
          low_52_week: 3200.75,
          first_purchase_date: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000).toISOString(),
          last_trade_date: new Date().toISOString(),
          updated_at: new Date().toISOString()
        },
        {
          id: '3',
          account_id: 'demo',
          symbol: 'HDFC',
          quantity: 100,
          avg_price: 1595.25,
          market_price: 1612.75,
          current_price: 1612.75,
          market_value: 161275,
          cost_basis: 159525,
          unrealized_pnl: 1750,
          unrealized_pnl_percent: 1.10,
          realized_pnl: 0,
          day_change: 14.25,
          day_change_percent: 0.89,
          weight_percent: 21.7,
          position_type: 'long' as const,
          last_trade_price: 1612.75,
          volume: 950000,
          high_52_week: 1720.40,
          low_52_week: 1350.90,
          first_purchase_date: new Date(Date.now() - 45 * 24 * 60 * 60 * 1000).toISOString(),
          last_trade_date: new Date().toISOString(),
          updated_at: new Date().toISOString()
        }
      ];
      
      setPositions(mockPositions);
      setLastUpdated(new Date());
    } catch (error) {
      console.error('Error fetching positions:', error);
    } finally {
      setLoading(false);
    }
  }, [accountId]);

  // Auto-refresh effect
  useEffect(() => {
    fetchPositions();
    
    if (autoRefresh && refreshInterval > 0) {
      const interval = setInterval(fetchPositions, refreshInterval);
      return () => clearInterval(interval);
    }
  }, [fetchPositions, autoRefresh, refreshInterval]);

  // Calculate total statistics
  const totalStats: TotalStats = React.useMemo(() => {
    const stats = positions.reduce(
      (acc, position) => {
        const marketValue = position.market_value;
        const totalPnL = position.unrealized_pnl;
        const dayPnL = position.day_change * position.quantity;
        
        return {
          totalValue: acc.totalValue + marketValue,
          totalPnL: acc.totalPnL + totalPnL,
          dayPnL: acc.dayPnL + dayPnL
        };
      },
      { totalValue: 0, totalPnL: 0, dayPnL: 0 }
    );
    
    const totalCost = positions.reduce(
      (acc, position) => acc + position.cost_basis,
      0
    );
    
    return {
      ...stats,
      totalPnLPercent: totalCost > 0 ? (stats.totalPnL / totalCost) * 100 : 0,
      dayPnLPercent: stats.totalValue > 0 ? (stats.dayPnL / stats.totalValue) * 100 : 0
    };
  }, [positions]);

  // Filter positions
  const filteredPositions = positions.filter(position => {
    const pnl = position.unrealized_pnl;
    const marketValue = position.market_value;
    
    // Profit/Loss filter
    if (pnl > 0 && !filters.showProfitable) return false;
    if (pnl < 0 && !filters.showLosing) return false;
    if (pnl === 0 && !filters.showZero) return false;
    
    // Minimum value filter
    if (marketValue < filters.minValue) return false;
    
    // Symbol filter
    if (filters.symbolFilter && 
        !position.symbol.toLowerCase().includes(filters.symbolFilter.toLowerCase())) {
      return false;
    }
    
    return true;
  });

  const handleFilterChange = (field: keyof FilterOptions, value: any) => {
    setFilters(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const getPnLColor = (pnl: number, theme: any) => {
    if (pnl > 0) return theme.palette.success.main;
    if (pnl < 0) return theme.palette.error.main;
    return theme.palette.text.secondary;
  };

  const getSymbolDisplayName = (symbol: string) => {
    const symbolMap: { [key: string]: string } = {
      'RELIANCE': 'Reliance Industries',
      'TCS': 'Tata Consultancy Services',
      'HDFC': 'HDFC Bank'
    };
    return symbolMap[symbol] || symbol;
  };

  const getSectorForSymbol = (symbol: string) => {
    const sectorMap: { [key: string]: string } = {
      'RELIANCE': 'Energy',
      'TCS': 'IT',
      'HDFC': 'Banking'
    };
    return sectorMap[symbol] || 'Other';
  };

  const getSectorColor = (sector: string) => {
    const colors = {
      'Banking': theme.palette.primary.main,
      'IT': theme.palette.secondary.main,
      'Energy': theme.palette.warning.main,
      'Pharma': theme.palette.info.main,
      'Auto': theme.palette.success.main,
      'FMCG': theme.palette.error.main,
    };
    return colors[sector as keyof typeof colors] || theme.palette.grey[500];
  };

  if (loading && positions.length === 0) {
    return (
      <Card>
        <CardContent>
          <Box display="flex" justifyContent="center" alignItems="center" minHeight={200}>
            <CircularProgress />
          </Box>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader
        title={
          <Box display="flex" alignItems="center" gap={1}>
            <AccountBalance color="primary" />
            <Typography variant="h6">Positions</Typography>
            <Chip 
              label={`${filteredPositions.length} positions`} 
              size="small" 
              variant="outlined" 
            />
          </Box>
        }
        action={
          <Box display="flex" alignItems="center" gap={1}>
            <FormControlLabel
              control={
                <Switch
                  checked={autoRefresh}
                  onChange={(e) => setAutoRefresh(e.target.checked)}
                  size="small"
                />
              }
              label="Auto Refresh"
              labelPlacement="start"
            />
            <Tooltip title="Refresh Now">
              <IconButton onClick={() => fetchPositions()} disabled={loading}>
                <Refresh />
              </IconButton>
            </Tooltip>
          </Box>
        }
      />
      
      <CardContent>
        {/* Summary Statistics */}
        <Grid container spacing={2} sx={{ mb: 3 }}>
          <Grid item xs={6} md={3}>
            <Box textAlign="center" p={1} bgcolor="background.paper" borderRadius={1}>
              <Typography variant="body2" color="text.secondary">
                Total Value
              </Typography>
              <Typography variant="h6" color="primary">
                {formatCurrency(totalStats.totalValue)}
              </Typography>
            </Box>
          </Grid>
          <Grid item xs={6} md={3}>
            <Box textAlign="center" p={1} bgcolor="background.paper" borderRadius={1}>
              <Typography variant="body2" color="text.secondary">
                Total P&L
              </Typography>
              <Typography 
                variant="h6" 
                color={getPnLColor(totalStats.totalPnL, theme)}
              >
                {formatCurrency(totalStats.totalPnL)}
              </Typography>
              <Typography 
                variant="caption" 
                color={getPnLColor(totalStats.totalPnL, theme)}
              >
                ({formatPercentage(totalStats.totalPnLPercent)})
              </Typography>
            </Box>
          </Grid>
          <Grid item xs={6} md={3}>
            <Box textAlign="center" p={1} bgcolor="background.paper" borderRadius={1}>
              <Typography variant="body2" color="text.secondary">
                Day P&L
              </Typography>
              <Typography 
                variant="h6" 
                color={getPnLColor(totalStats.dayPnL, theme)}
              >
                {formatCurrency(totalStats.dayPnL)}
              </Typography>
              <Typography 
                variant="caption" 
                color={getPnLColor(totalStats.dayPnL, theme)}
              >
                ({formatPercentage(totalStats.dayPnLPercent)})
              </Typography>
            </Box>
          </Grid>
          <Grid item xs={6} md={3}>
            <Box textAlign="center" p={1} bgcolor="background.paper" borderRadius={1}>
              <Typography variant="body2" color="text.secondary">
                Last Updated
              </Typography>
              <Typography variant="body2">
                {lastUpdated ? lastUpdated.toLocaleTimeString() : '--'}
              </Typography>
            </Box>
          </Grid>
        </Grid>

        {/* Filters */}
        <Box mb={2} p={2} bgcolor="background.default" borderRadius={1}>
          <Grid container spacing={2} alignItems="center">
            <Grid item xs={12} sm={6} md={3}>
              <TextField
                fullWidth
                size="small"
                label="Filter by Symbol"
                value={filters.symbolFilter}
                onChange={(e) => handleFilterChange('symbolFilter', e.target.value)}
                placeholder="Search symbols..."
              />
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <TextField
                fullWidth
                size="small"
                type="number"
                label="Min Value"
                value={filters.minValue}
                onChange={(e) => handleFilterChange('minValue', Number(e.target.value))}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <Box display="flex" gap={1} flexWrap="wrap">
                <FormControlLabel
                  control={
                    <Switch
                      checked={filters.showProfitable}
                      onChange={(e) => handleFilterChange('showProfitable', e.target.checked)}
                      size="small"
                    />
                  }
                  label="Profitable"
                />
                <FormControlLabel
                  control={
                    <Switch
                      checked={filters.showLosing}
                      onChange={(e) => handleFilterChange('showLosing', e.target.checked)}
                      size="small"
                    />
                  }
                  label="Losing"
                />
                <FormControlLabel
                  control={
                    <Switch
                      checked={filters.showZero}
                      onChange={(e) => handleFilterChange('showZero', e.target.checked)}
                      size="small"
                    />
                  }
                  label="Zero P&L"
                />
              </Box>
            </Grid>
          </Grid>
        </Box>

        {/* Positions Table */}
        <TableContainer component={Paper} variant="outlined">
          <Table size="small">
            <TableHead>
              <TableRow sx={{ bgcolor: 'background.default' }}>
                <TableCell>Symbol</TableCell>
                <TableCell align="right">Quantity</TableCell>
                <TableCell align="right">Avg Price</TableCell>
                <TableCell align="right">Current Price</TableCell>
                <TableCell align="right">Market Value</TableCell>
                <TableCell align="right">Total P&L</TableCell>
                <TableCell align="right">Day P&L</TableCell>
                <TableCell align="center">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filteredPositions.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} align="center" sx={{ py: 4 }}>
                    <Typography variant="body2" color="text.secondary">
                      No positions found matching the current filters
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : (
                filteredPositions.map((position) => (
                  <TableRow 
                    key={position.id}
                    hover
                    sx={{ cursor: onPositionSelect ? 'pointer' : 'default' }}
                    onClick={() => onPositionSelect && onPositionSelect(position)}
                  >
                    <TableCell>
                      <Box>
                        <Typography variant="body2" fontWeight="bold">
                          {position.symbol}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {getSymbolDisplayName(position.symbol)}
                        </Typography>
                        <Box mt={0.5}>
                          <Chip
                            label={getSectorForSymbol(position.symbol)}
                            size="small"
                            sx={{ 
                              bgcolor: getSectorColor(getSectorForSymbol(position.symbol)),
                              color: 'white',
                              fontSize: '0.7rem',
                              height: 20
                            }}
                          />
                        </Box>
                      </Box>
                    </TableCell>
                    <TableCell align="right">
                      <Typography variant="body2">
                        {formatNumber(position.quantity)}
                      </Typography>
                    </TableCell>
                    <TableCell align="right">
                      <Typography variant="body2">
                        ₹{formatNumber(position.avg_price)}
                      </Typography>
                    </TableCell>
                    <TableCell align="right">
                      <Typography variant="body2" fontWeight="bold">
                        ₹{formatNumber(position.current_price)}
                      </Typography>
                      <Typography 
                        variant="caption" 
                        color={getPnLColor(position.day_change, theme)}
                      >
                        {position.day_change > 0 ? '+' : ''}
                        {formatNumber(position.day_change)}
                      </Typography>
                    </TableCell>
                    <TableCell align="right">
                      <Typography variant="body2" fontWeight="bold">
                        {formatCurrency(position.market_value)}
                      </Typography>
                    </TableCell>
                    <TableCell align="right">
                      <Typography 
                        variant="body2" 
                        fontWeight="bold"
                        color={getPnLColor(position.unrealized_pnl, theme)}
                      >
                        {formatCurrency(position.unrealized_pnl)}
                      </Typography>
                      <Typography 
                        variant="caption" 
                        color={getPnLColor(position.unrealized_pnl, theme)}
                      >
                        ({formatPercentage(position.unrealized_pnl_percent)})
                      </Typography>
                    </TableCell>
                    <TableCell align="right">
                      <Typography 
                        variant="body2" 
                        fontWeight="bold"
                        color={getPnLColor(position.day_change * position.quantity, theme)}
                      >
                        {formatCurrency(position.day_change * position.quantity)}
                      </Typography>
                      <Typography 
                        variant="caption" 
                        color={getPnLColor(position.day_change, theme)}
                      >
                        ({formatPercentage(position.day_change_percent)})
                      </Typography>
                    </TableCell>
                    <TableCell align="center">
                      <Box display="flex" justifyContent="center" gap={0.5}>
                        <Tooltip title="View Chart">
                          <IconButton size="small">
                            <Timeline fontSize="small" />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="More Actions">
                          <IconButton size="small">
                            <MoreVert fontSize="small" />
                          </IconButton>
                        </Tooltip>
                      </Box>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </CardContent>
    </Card>
  );
};

export default PositionsTable;
