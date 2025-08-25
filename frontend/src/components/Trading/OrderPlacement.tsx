import React, { useState, useEffect } from 'react';
import {
  Card,
  CardContent,
  CardHeader,
  Grid,
  TextField,
  Button,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Typography,
  Box,
  Chip,
  Alert,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Divider,
  InputAdornment,
  IconButton,
  Tooltip
} from '@mui/material';
import {
  TrendingUp,
  TrendingDown,
  Info,
  Calculate,
  Speed,
  AccessTime,
  MonetizationOn,
  Warning,
  CheckCircle
} from '@mui/icons-material';
import { apiService } from '../../services/api';
import { formatCurrency, formatNumber } from '../../utils';

interface OrderPlacementProps {
  symbol?: string;
  currentPrice?: number;
  onOrderSubmit?: (order: any) => void;
}

interface OrderForm {
  symbol: string;
  orderType: 'MARKET' | 'LIMIT' | 'STOP' | 'STOP_LIMIT';
  side: 'BUY' | 'SELL';
  quantity: number;
  price?: number;
  stopPrice?: number;
  validity: 'DAY' | 'IOC' | 'GTD';
  product: 'CNC' | 'MIS' | 'NRML';
}

interface OrderPreview {
  totalValue: number;
  brokerage: number;
  stt: number;
  transactionCharges: number;
  gst: number;
  stampDuty: number;
  totalCharges: number;
  netAmount: number;
  marginRequired?: number;
}

const OrderPlacement: React.FC<OrderPlacementProps> = ({
  symbol: initialSymbol = '',
  currentPrice = 0,
  onOrderSubmit
}) => {
  const [orderForm, setOrderForm] = useState<OrderForm>({
    symbol: initialSymbol,
    orderType: 'MARKET',
    side: 'BUY',
    quantity: 0,
    validity: 'DAY',
    product: 'CNC'
  });

  const [marketData, setMarketData] = useState<any>(null);
  const [orderPreview, setOrderPreview] = useState<OrderPreview | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmDialog, setConfirmDialog] = useState(false);
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [showSearch, setShowSearch] = useState(false);

  // Fetch market data when symbol changes
  useEffect(() => {
    if (orderForm.symbol) {
      fetchMarketData(orderForm.symbol);
    }
  }, [orderForm.symbol]);

  // Calculate order preview when form changes
  useEffect(() => {
    if (orderForm.symbol && orderForm.quantity > 0) {
      calculateOrderPreview();
    }
  }, [orderForm, marketData]);

  const fetchMarketData = async (symbol: string) => {
    try {
      const response = await apiService.getMarketData(symbol);
      setMarketData(response);
    } catch (error) {
      console.error('Failed to fetch market data:', error);
      // Use mock data for demonstration
      setMarketData({
        symbol: symbol,
        ltp: currentPrice || 25000,
        change: 120.50,
        changePercent: 0.48,
        open: 24950,
        high: 25100,
        low: 24920,
        close: 24879.50,
        volume: 1234567,
        bid: 24998,
        ask: 25002,
        lastUpdated: new Date().toISOString()
      });
    }
  };

  const calculateOrderPreview = async () => {
    try {
      const price = getEffectivePrice();
      if (!price || !orderForm.quantity) return;

      // Calculate order preview with Indian market charges
      const totalValue = price * orderForm.quantity;
      
      // STT (Securities Transaction Tax)
      const sttRate = orderForm.side === 'BUY' ? 0.001 : 0.0025; // 0.1% for buy, 0.25% for sell
      const stt = totalValue * sttRate;
      
      // Brokerage (typically 0.03% or ₹20 per order, whichever is lower)
      const brokerageRate = 0.0003;
      const brokerage = Math.min(totalValue * brokerageRate, 20);
      
      // Transaction charges (NSE: 0.00345%)
      const transactionCharges = totalValue * 0.0000345;
      
      // SEBI charges (₹10 per crore)
      const sebiCharges = (totalValue / 10000000) * 10;
      
      // Stamp duty (0.003% for buy, 0% for sell)
      const stampDuty = orderForm.side === 'BUY' ? totalValue * 0.00003 : 0;
      
      // GST on brokerage and transaction charges
      const gst = (brokerage + transactionCharges + sebiCharges) * 0.18;
      
      const totalCharges = stt + brokerage + transactionCharges + sebiCharges + stampDuty + gst;
      const netAmount = orderForm.side === 'BUY' ? totalValue + totalCharges : totalValue - totalCharges;
      
      // Margin calculation for different products
      let marginRequired = 0;
      if (orderForm.product === 'MIS') {
        marginRequired = totalValue * 0.20; // 20% margin for intraday
      } else if (orderForm.product === 'NRML') {
        marginRequired = totalValue * 0.50; // 50% margin for overnight futures
      } else {
        marginRequired = netAmount; // Full amount for CNC
      }

      setOrderPreview({
        totalValue,
        brokerage,
        stt,
        transactionCharges,
        gst,
        stampDuty,
        totalCharges,
        netAmount,
        marginRequired
      });
    } catch (error) {
      console.error('Failed to calculate order preview:', error);
    }
  };

  const getEffectivePrice = () => {
    if (orderForm.orderType === 'MARKET') {
      return marketData?.ltp || currentPrice;
    } else if (orderForm.orderType === 'LIMIT') {
      return orderForm.price || 0;
    } else if (orderForm.orderType === 'STOP') {
      return orderForm.stopPrice || 0;
    } else if (orderForm.orderType === 'STOP_LIMIT') {
      return orderForm.price || 0;
    }
    return 0;
  };

  const searchSymbols = async (query: string) => {
    try {
      const response = await apiService.searchSymbols(query);
      setSearchResults(response || []);
    } catch (error) {
      console.error('Failed to search symbols:', error);
      // Mock search results for demonstration
      setSearchResults([
        { symbol: 'NIFTY50', name: 'NIFTY 50', exchange: 'NSE' },
        { symbol: 'SENSEX', name: 'S&P BSE SENSEX', exchange: 'BSE' },
        { symbol: 'RELIANCE', name: 'Reliance Industries Limited', exchange: 'NSE' }
      ]);
    }
  };

  const handleInputChange = (field: keyof OrderForm, value: any) => {
    setOrderForm(prev => ({
      ...prev,
      [field]: value
    }));
    setError(null);
  };

  const handleSymbolSearch = (value: string) => {
    setOrderForm(prev => ({ ...prev, symbol: value }));
    if (value.length > 2) {
      searchSymbols(value);
      setShowSearch(true);
    } else {
      setShowSearch(false);
    }
  };

  const selectSymbol = (symbol: any) => {
    setOrderForm(prev => ({ ...prev, symbol: symbol.symbol }));
    setShowSearch(false);
  };

  const validateOrder = (): string | null => {
    if (!orderForm.symbol) return 'Please select a symbol';
    if (orderForm.quantity <= 0) return 'Please enter a valid quantity';
    if (orderForm.orderType === 'LIMIT' && (!orderForm.price || orderForm.price <= 0)) {
      return 'Please enter a valid limit price';
    }
    if (orderForm.orderType === 'STOP' && (!orderForm.stopPrice || orderForm.stopPrice <= 0)) {
      return 'Please enter a valid stop price';
    }
    if (orderForm.orderType === 'STOP_LIMIT') {
      if (!orderForm.price || orderForm.price <= 0) return 'Please enter a valid limit price';
      if (!orderForm.stopPrice || orderForm.stopPrice <= 0) return 'Please enter a valid stop price';
    }
    return null;
  };

  const handleSubmitOrder = async () => {
    const validation = validateOrder();
    if (validation) {
      setError(validation);
      return;
    }
    setConfirmDialog(true);
  };

  const confirmOrder = async () => {
    setLoading(true);
    try {
      const orderData = {
        symbol: orderForm.symbol,
        order_type: orderForm.orderType,
        side: orderForm.side,
        quantity: orderForm.quantity,
        price: getEffectivePrice(),
        stop_price: orderForm.stopPrice,
        time_in_force: orderForm.validity
      };

      const response = await apiService.placeOrder(orderData);
      
      if (onOrderSubmit) {
        onOrderSubmit(response);
      }
      
      setConfirmDialog(false);
      setOrderForm({
        symbol: '',
        orderType: 'MARKET',
        side: 'BUY',
        quantity: 0,
        validity: 'DAY',
        product: 'CNC'
      });
      setOrderPreview(null);
    } catch (error: any) {
      setError(error.response?.data?.message || 'Failed to place order');
    } finally {
      setLoading(false);
    }
  };

  const getOrderTypeColor = (type: string) => {
    switch (type) {
      case 'MARKET': return 'primary';
      case 'LIMIT': return 'secondary';
      case 'STOP': return 'warning';
      case 'STOP_LIMIT': return 'info';
      default: return 'default';
    }
  };

  return (
    <Card>
      <CardHeader
        title={
          <Box display="flex" alignItems="center" gap={1}>
            <MonetizationOn color="primary" />
            <Typography variant="h6">Place Order</Typography>
          </Box>
        }
        action={
          <Chip
            icon={orderForm.side === 'BUY' ? <TrendingUp /> : <TrendingDown />}
            label={orderForm.side}
            color={orderForm.side === 'BUY' ? 'success' : 'error'}
            variant="outlined"
          />
        }
      />
      <CardContent>
        <Grid container spacing={3}>
          {/* Symbol Selection */}
          <Grid item xs={12} md={6}>
            <TextField
              fullWidth
              label="Symbol"
              value={orderForm.symbol}
              onChange={(e) => handleSymbolSearch(e.target.value)}
              placeholder="Search stocks, indices..."
              InputProps={{
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton size="small">
                      <Info />
                    </IconButton>
                  </InputAdornment>
                )
              }}
            />
            {showSearch && searchResults.length > 0 && (
              <Card sx={{ mt: 1, maxHeight: 200, overflow: 'auto' }}>
                {searchResults.map((result, index) => (
                  <Box
                    key={index}
                    p={1}
                    sx={{ cursor: 'pointer', '&:hover': { bgcolor: 'action.hover' } }}
                    onClick={() => selectSymbol(result)}
                  >
                    <Typography variant="body2" fontWeight="bold">
                      {result.symbol}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {result.name} ({result.exchange})
                    </Typography>
                  </Box>
                ))}
              </Card>
            )}
          </Grid>

          {/* Current Price Display */}
          {marketData && (
            <Grid item xs={12} md={6}>
              <Card variant="outlined">
                <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
                  <Typography variant="body2" color="text.secondary">
                    Current Price
                  </Typography>
                  <Typography variant="h6" color="primary">
                    ₹{formatNumber(marketData.ltp)}
                  </Typography>
                  <Typography
                    variant="body2"
                    color={marketData.change >= 0 ? 'success.main' : 'error.main'}
                  >
                    {marketData.change >= 0 ? '+' : ''}
                    {marketData.change} ({marketData.changePercent}%)
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          )}

          {/* Order Type and Side */}
          <Grid item xs={6} md={3}>
            <FormControl fullWidth>
              <InputLabel>Order Type</InputLabel>
              <Select
                value={orderForm.orderType}
                label="Order Type"
                onChange={(e) => handleInputChange('orderType', e.target.value)}
              >
                <MenuItem value="MARKET">
                  <Box display="flex" alignItems="center" gap={1}>
                    <Speed fontSize="small" />
                    Market
                  </Box>
                </MenuItem>
                <MenuItem value="LIMIT">
                  <Box display="flex" alignItems="center" gap={1}>
                    <Calculate fontSize="small" />
                    Limit
                  </Box>
                </MenuItem>
                <MenuItem value="STOP">
                  <Box display="flex" alignItems="center" gap={1}>
                    <Warning fontSize="small" />
                    Stop Loss
                  </Box>
                </MenuItem>
                <MenuItem value="STOP_LIMIT">
                  <Box display="flex" alignItems="center" gap={1}>
                    <AccessTime fontSize="small" />
                    Stop Limit
                  </Box>
                </MenuItem>
              </Select>
            </FormControl>
          </Grid>

          <Grid item xs={6} md={3}>
            <FormControl fullWidth>
              <InputLabel>Side</InputLabel>
              <Select
                value={orderForm.side}
                label="Side"
                onChange={(e) => handleInputChange('side', e.target.value)}
              >
                <MenuItem value="BUY">
                  <Box display="flex" alignItems="center" gap={1} color="success.main">
                    <TrendingUp fontSize="small" />
                    Buy
                  </Box>
                </MenuItem>
                <MenuItem value="SELL">
                  <Box display="flex" alignItems="center" gap={1} color="error.main">
                    <TrendingDown fontSize="small" />
                    Sell
                  </Box>
                </MenuItem>
              </Select>
            </FormControl>
          </Grid>

          {/* Quantity */}
          <Grid item xs={6} md={3}>
            <TextField
              fullWidth
              type="number"
              label="Quantity"
              value={orderForm.quantity || ''}
              onChange={(e) => handleInputChange('quantity', parseInt(e.target.value) || 0)}
              InputProps={{
                inputProps: { min: 1 }
              }}
            />
          </Grid>

          {/* Product Type */}
          <Grid item xs={6} md={3}>
            <FormControl fullWidth>
              <InputLabel>Product</InputLabel>
              <Select
                value={orderForm.product}
                label="Product"
                onChange={(e) => handleInputChange('product', e.target.value)}
              >
                <MenuItem value="CNC">CNC (Delivery)</MenuItem>
                <MenuItem value="MIS">MIS (Intraday)</MenuItem>
                <MenuItem value="NRML">NRML (Normal)</MenuItem>
              </Select>
            </FormControl>
          </Grid>

          {/* Price Fields */}
          {(orderForm.orderType === 'LIMIT' || orderForm.orderType === 'STOP_LIMIT') && (
            <Grid item xs={6} md={3}>
              <TextField
                fullWidth
                type="number"
                label="Limit Price"
                value={orderForm.price || ''}
                onChange={(e) => handleInputChange('price', parseFloat(e.target.value) || 0)}
                InputProps={{
                  startAdornment: <InputAdornment position="start">₹</InputAdornment>,
                  inputProps: { step: 0.05, min: 0 }
                }}
              />
            </Grid>
          )}

          {(orderForm.orderType === 'STOP' || orderForm.orderType === 'STOP_LIMIT') && (
            <Grid item xs={6} md={3}>
              <TextField
                fullWidth
                type="number"
                label="Stop Price"
                value={orderForm.stopPrice || ''}
                onChange={(e) => handleInputChange('stopPrice', parseFloat(e.target.value) || 0)}
                InputProps={{
                  startAdornment: <InputAdornment position="start">₹</InputAdornment>,
                  inputProps: { step: 0.05, min: 0 }
                }}
              />
            </Grid>
          )}

          {/* Validity */}
          <Grid item xs={6} md={3}>
            <FormControl fullWidth>
              <InputLabel>Validity</InputLabel>
              <Select
                value={orderForm.validity}
                label="Validity"
                onChange={(e) => handleInputChange('validity', e.target.value)}
              >
                <MenuItem value="DAY">Day</MenuItem>
                <MenuItem value="IOC">IOC (Immediate or Cancel)</MenuItem>
                <MenuItem value="GTD">GTD (Good Till Date)</MenuItem>
              </Select>
            </FormControl>
          </Grid>

          {/* Order Preview */}
          {orderPreview && (
            <Grid item xs={12}>
              <Card variant="outlined">
                <CardHeader
                  title={
                    <Typography variant="h6" color="primary">
                      Order Preview
                    </Typography>
                  }
                />
                <CardContent>
                  <Grid container spacing={2}>
                    <Grid item xs={6} md={4}>
                      <Typography variant="body2" color="text.secondary">
                        Total Value
                      </Typography>
                      <Typography variant="h6">
                        {formatCurrency(orderPreview.totalValue)}
                      </Typography>
                    </Grid>
                    <Grid item xs={6} md={4}>
                      <Typography variant="body2" color="text.secondary">
                        Total Charges
                      </Typography>
                      <Typography variant="h6" color="error">
                        {formatCurrency(orderPreview.totalCharges)}
                      </Typography>
                    </Grid>
                    <Grid item xs={6} md={4}>
                      <Typography variant="body2" color="text.secondary">
                        Net Amount
                      </Typography>
                      <Typography variant="h6" color="primary" fontWeight="bold">
                        {formatCurrency(orderPreview.netAmount)}
                      </Typography>
                    </Grid>
                    <Grid item xs={12}>
                      <Divider sx={{ my: 1 }} />
                      <Box display="flex" justifyContent="space-between" flexWrap="wrap" gap={1}>
                        <Typography variant="caption">
                          Brokerage: {formatCurrency(orderPreview.brokerage)}
                        </Typography>
                        <Typography variant="caption">
                          STT: {formatCurrency(orderPreview.stt)}
                        </Typography>
                        <Typography variant="caption">
                          Transaction: {formatCurrency(orderPreview.transactionCharges)}
                        </Typography>
                        <Typography variant="caption">
                          GST: {formatCurrency(orderPreview.gst)}
                        </Typography>
                        {orderPreview.stampDuty > 0 && (
                          <Typography variant="caption">
                            Stamp Duty: {formatCurrency(orderPreview.stampDuty)}
                          </Typography>
                        )}
                      </Box>
                      {orderPreview.marginRequired !== undefined && (
                        <Typography variant="body2" color="warning.main" sx={{ mt: 1 }}>
                          Margin Required: {formatCurrency(orderPreview.marginRequired)}
                        </Typography>
                      )}
                    </Grid>
                  </Grid>
                </CardContent>
              </Card>
            </Grid>
          )}

          {/* Error Display */}
          {error && (
            <Grid item xs={12}>
              <Alert severity="error" onClose={() => setError(null)}>
                {error}
              </Alert>
            </Grid>
          )}

          {/* Submit Button */}
          <Grid item xs={12}>
            <Button
              fullWidth
              variant="contained"
              size="large"
              color={orderForm.side === 'BUY' ? 'success' : 'error'}
              onClick={handleSubmitOrder}
              disabled={loading || !orderForm.symbol || orderForm.quantity <= 0}
              startIcon={orderForm.side === 'BUY' ? <TrendingUp /> : <TrendingDown />}
              sx={{ py: 1.5 }}
            >
              {loading ? 'Processing...' : `${orderForm.side} ${orderForm.symbol || 'STOCK'}`}
            </Button>
          </Grid>
        </Grid>
      </CardContent>

      {/* Confirmation Dialog */}
      <Dialog open={confirmDialog} onClose={() => setConfirmDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>
          <Box display="flex" alignItems="center" gap={1}>
            <CheckCircle color="success" />
            Confirm Order
          </Box>
        </DialogTitle>
        <DialogContent>
          <Typography variant="body1" gutterBottom>
            Please review your order details before confirming:
          </Typography>
          <Box sx={{ mt: 2, p: 2, bgcolor: 'background.paper', borderRadius: 1 }}>
            <Grid container spacing={1}>
              <Grid item xs={6}>
                <Typography variant="body2" color="text.secondary">Symbol:</Typography>
                <Typography variant="body1" fontWeight="bold">{orderForm.symbol}</Typography>
              </Grid>
              <Grid item xs={6}>
                <Typography variant="body2" color="text.secondary">Side:</Typography>
                <Typography variant="body1" color={orderForm.side === 'BUY' ? 'success.main' : 'error.main'}>
                  {orderForm.side}
                </Typography>
              </Grid>
              <Grid item xs={6}>
                <Typography variant="body2" color="text.secondary">Quantity:</Typography>
                <Typography variant="body1">{formatNumber(orderForm.quantity)}</Typography>
              </Grid>
              <Grid item xs={6}>
                <Typography variant="body2" color="text.secondary">Type:</Typography>
                <Typography variant="body1">{orderForm.orderType}</Typography>
              </Grid>
              {orderForm.price && (
                <Grid item xs={6}>
                  <Typography variant="body2" color="text.secondary">Price:</Typography>
                  <Typography variant="body1">₹{formatNumber(orderForm.price)}</Typography>
                </Grid>
              )}
              {orderPreview && (
                <Grid item xs={12}>
                  <Divider sx={{ my: 1 }} />
                  <Typography variant="body2" color="text.secondary">Net Amount:</Typography>
                  <Typography variant="h6" color="primary">
                    {formatCurrency(orderPreview.netAmount)}
                  </Typography>
                </Grid>
              )}
            </Grid>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setConfirmDialog(false)} color="inherit">
            Cancel
          </Button>
          <Button
            onClick={confirmOrder}
            variant="contained"
            color={orderForm.side === 'BUY' ? 'success' : 'error'}
            disabled={loading}
          >
            {loading ? 'Placing Order...' : 'Confirm Order'}
          </Button>
        </DialogActions>
      </Dialog>
    </Card>
  );
};

export default OrderPlacement;
