import React, { useEffect, useRef, useState, useCallback } from 'react';
import {
  Box,
  Paper,
  Typography,
  ButtonGroup,
  Button,
  IconButton,
  Menu,
  MenuItem,
  Toolbar,
  Chip,
  FormControl,
  Select,
  SelectChangeEvent,
  CircularProgress,
  Alert,
} from '@mui/material';
import {
  MoreVert,
  Fullscreen,
  Settings,
  TrendingUp,
  ShowChart,
  Timeline,
} from '@mui/icons-material';
import {
  createChart,
  IChartApi,
  ISeriesApi,
  ColorType,
  LineStyle,
  CrosshairMode,
  PriceScaleMode,
  CandlestickData,
  LineData,
  Time,
} from 'lightweight-charts';
import { useMarketData, useBatchMarketData } from '../../hooks';
import { apiService } from '../../services/api';
import type { OHLCData, TechnicalIndicator } from '../../types';

interface TradingChartProps {
  symbol: string;
  height?: number;
  showToolbar?: boolean;
  showIndicators?: boolean;
  initialTimeframe?: string;
}

type Timeframe = '1m' | '5m' | '15m' | '1h' | '4h' | '1D' | '1W' | '1M';
type ChartType = 'candlestick' | 'line' | 'area';
type Indicator = 'sma' | 'ema' | 'rsi' | 'macd' | 'bollinger' | 'volume';

const TradingChart: React.FC<TradingChartProps> = ({
  symbol,
  height = 500,
  showToolbar = true,
  showIndicators = true,
  initialTimeframe = '1D',
}) => {
  const chartContainerRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<IChartApi | null>(null);
  const candlestickSeriesRef = useRef<ISeriesApi<'Candlestick'> | null>(null);
  const volumeSeriesRef = useRef<ISeriesApi<'Histogram'> | null>(null);
  const indicatorSeriesRef = useRef<Map<string, ISeriesApi<any>>>(new Map());

  const [timeframe, setTimeframe] = useState<Timeframe>(initialTimeframe as Timeframe);
  const [chartType, setChartType] = useState<ChartType>('candlestick');
  const [activeIndicators, setActiveIndicators] = useState<Set<Indicator>>(new Set(['volume' as Indicator]));
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [menuAnchor, setMenuAnchor] = useState<HTMLElement | null>(null);

  const [ohlcData, setOhlcData] = useState<CandlestickData[]>([]);
  const [volumeData, setVolumeData] = useState<any[]>([]);
  const [indicatorData, setIndicatorData] = useState<Map<string, any[]>>(new Map());

  // Fetch market data
  const { data: currentMarketData } = useMarketData(symbol);

  const initializeChart = useCallback(() => {
    if (!chartContainerRef.current) return;

    const chart = createChart(chartContainerRef.current, {
      width: chartContainerRef.current.clientWidth,
      height: height,
      layout: {
        background: { type: ColorType.Solid, color: '#ffffff' },
        textColor: '#333',
        fontSize: 12,
        fontFamily: 'Roboto, Helvetica, Arial, sans-serif',
      },
      grid: {
        vertLines: { color: '#f0f0f0' },
        horzLines: { color: '#f0f0f0' },
      },
      crosshair: {
        mode: CrosshairMode.Normal,
        vertLine: {
          color: '#758696',
          width: 1,
          style: LineStyle.Dashed,
        },
        horzLine: {
          color: '#758696',
          width: 1,
          style: LineStyle.Dashed,
        },
      },
      rightPriceScale: {
        scaleMargins: {
          top: 0.1,
          bottom: 0.2,
        },
        mode: PriceScaleMode.Normal,
        borderVisible: false,
      },
      timeScale: {
        borderVisible: false,
        timeVisible: true,
        secondsVisible: false,
      },
      handleScroll: {
        mouseWheel: true,
        pressedMouseMove: true,
      },
      handleScale: {
        axisPressedMouseMove: true,
        mouseWheel: true,
        pinch: true,
      },
    });

    chartRef.current = chart;

    // Create candlestick series
    const candlestickSeries = chart.addCandlestickSeries({
      upColor: '#22c55e',
      downColor: '#ef4444',
      borderUpColor: '#22c55e',
      borderDownColor: '#ef4444',
      wickUpColor: '#22c55e',
      wickDownColor: '#ef4444',
    });

    candlestickSeriesRef.current = candlestickSeries;

    // Create volume series
    const volumeSeries = chart.addHistogramSeries({
      color: '#26a69a',
      priceFormat: {
        type: 'volume',
      },
      priceScaleId: 'volume',
    });

    volumeSeriesRef.current = volumeSeries;

    // Set volume series to bottom scale
    chart.priceScale('volume').applyOptions({
      scaleMargins: {
        top: 0.8,
        bottom: 0,
      },
    });

    // Handle resize
    const handleResize = () => {
      if (chartContainerRef.current && chart) {
        chart.applyOptions({
          width: chartContainerRef.current.clientWidth,
        });
      }
    };

    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      if (chart) {
        chart.remove();
      }
    };
  }, [height]);

  const fetchOHLCData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const endDate = new Date();
      const startDate = new Date();
      
      // Calculate start date based on timeframe
      switch (timeframe) {
        case '1m':
        case '5m':
        case '15m':
          startDate.setDate(endDate.getDate() - 1); // 1 day
          break;
        case '1h':
          startDate.setDate(endDate.getDate() - 7); // 1 week
          break;
        case '4h':
          startDate.setMonth(endDate.getMonth() - 1); // 1 month
          break;
        case '1D':
          startDate.setMonth(endDate.getMonth() - 6); // 6 months
          break;
        case '1W':
          startDate.setFullYear(endDate.getFullYear() - 2); // 2 years
          break;
        case '1M':
          startDate.setFullYear(endDate.getFullYear() - 5); // 5 years
          break;
      }

      const data = await apiService.getOHLCData(
        symbol,
        timeframe,
        startDate.toISOString(),
        endDate.toISOString()
      );

      // Convert data to lightweight-charts format
      const candlestickData: CandlestickData[] = data.map((item: OHLCData) => ({
        time: (item.timestamp / 1000) as Time,
        open: item.open,
        high: item.high,
        low: item.low,
        close: item.close,
      }));

      const volumeData = data.map((item: OHLCData) => ({
        time: (item.timestamp / 1000) as Time,
        value: item.volume,
        color: item.close >= item.open ? '#22c55e' : '#ef4444',
      }));

      setOhlcData(candlestickData);
      setVolumeData(volumeData);

      // Update chart series
      if (candlestickSeriesRef.current) {
        candlestickSeriesRef.current.setData(candlestickData);
      }
      if (volumeSeriesRef.current) {
        volumeSeriesRef.current.setData(volumeData);
      }

      // Fetch indicators if enabled
      if (activeIndicators.size > 0) {
        await fetchIndicators(data);
      }

    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch chart data');
    } finally {
      setLoading(false);
    }
  }, [symbol, timeframe, activeIndicators]);

  const fetchIndicators = useCallback(async (ohlcData: OHLCData[]) => {
    const newIndicatorData = new Map();

    for (const indicator of Array.from(activeIndicators)) {
      if (indicator === 'volume') continue; // Volume is handled separately

      try {
        const data = await apiService.getTechnicalIndicators(symbol, indicator, {
          period: indicator === 'rsi' ? 14 : 20,
          timeframe: timeframe,
        });

        const formattedData = data.map((item: TechnicalIndicator) => ({
          time: (item.timestamp / 1000) as Time,
          value: item.value,
        }));

        newIndicatorData.set(indicator, formattedData);

        // Add or update indicator series
        if (!indicatorSeriesRef.current.has(indicator)) {
          const series = chartRef.current?.addLineSeries({
            color: getIndicatorColor(indicator),
            lineWidth: 2,
            priceScaleId: indicator === 'rsi' ? 'rsi' : 'main',
          });
          if (series) {
            indicatorSeriesRef.current.set(indicator, series);
          }
        }

        const series = indicatorSeriesRef.current.get(indicator);
        if (series) {
          series.setData(formattedData);
        }

      } catch (err) {
        console.error(`Failed to fetch ${indicator} data:`, err);
      }
    }

    setIndicatorData(newIndicatorData);
  }, [symbol, timeframe, activeIndicators]);

  const getIndicatorColor = (indicator: Indicator): string => {
    const colors = {
      sma: '#ff6b35',
      ema: '#f7931e',
      rsi: '#9c27b0',
      macd: '#2196f3',
      bollinger: '#607d8b',
      volume: '#26a69a',
    };
    return colors[indicator] || '#333';
  };

  const handleTimeframeChange = (newTimeframe: Timeframe) => {
    setTimeframe(newTimeframe);
  };

  const handleIndicatorToggle = (indicator: Indicator) => {
    const newIndicators = new Set(activeIndicators);
    if (newIndicators.has(indicator)) {
      newIndicators.delete(indicator);
      // Remove series from chart
      const series = indicatorSeriesRef.current.get(indicator);
      if (series && chartRef.current) {
        chartRef.current.removeSeries(series);
        indicatorSeriesRef.current.delete(indicator);
      }
    } else {
      newIndicators.add(indicator);
    }
    setActiveIndicators(newIndicators);
  };

  const handleFullscreen = () => {
    if (chartContainerRef.current) {
      if (document.fullscreenElement) {
        document.exitFullscreen();
      } else {
        chartContainerRef.current.requestFullscreen();
      }
    }
  };

  // Initialize chart on mount
  useEffect(() => {
    const cleanup = initializeChart();
    return cleanup;
  }, [initializeChart]);

  // Fetch data when symbol or timeframe changes
  useEffect(() => {
    if (symbol && chartRef.current) {
      fetchOHLCData();
    }
  }, [symbol, fetchOHLCData]);

  // Real-time updates
  useEffect(() => {
    if (currentMarketData && candlestickSeriesRef.current) {
      // Update the last candlestick with current price
      const lastTime = Math.floor(Date.now() / 1000) as Time;
      candlestickSeriesRef.current.update({
        time: lastTime,
        open: currentMarketData.previous_close,
        high: currentMarketData.high,
        low: currentMarketData.low,
        close: currentMarketData.price,
      });
    }
  }, [currentMarketData]);

  const timeframes: Timeframe[] = ['1m', '5m', '15m', '1h', '4h', '1D', '1W', '1M'];
  const indicators: { key: Indicator; label: string }[] = [
    { key: 'volume', label: 'Volume' },
    { key: 'sma', label: 'SMA(20)' },
    { key: 'ema', label: 'EMA(20)' },
    { key: 'rsi', label: 'RSI(14)' },
    { key: 'macd', label: 'MACD' },
    { key: 'bollinger', label: 'Bollinger' },
  ];

  return (
    <Paper sx={{ p: 2, height: height + (showToolbar ? 60 : 0) }}>
      {showToolbar && (
        <Toolbar
          variant="dense"
          sx={{
            minHeight: 48,
            px: 1,
            mb: 1,
            borderBottom: '1px solid',
            borderColor: 'divider',
          }}
        >
          <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
            {symbol} - {timeframe}
            {currentMarketData && (
              <Chip
                label={`₹${currentMarketData.price.toFixed(2)}`}
                color={currentMarketData.change >= 0 ? 'success' : 'error'}
                size="small"
                sx={{ ml: 2 }}
              />
            )}
          </Typography>

          {/* Timeframe buttons */}
          <ButtonGroup size="small" sx={{ mr: 2 }}>
            {timeframes.map((tf) => (
              <Button
                key={tf}
                variant={timeframe === tf ? 'contained' : 'outlined'}
                onClick={() => handleTimeframeChange(tf)}
                size="small"
              >
                {tf}
              </Button>
            ))}
          </ButtonGroup>

          {/* Indicator toggles */}
          {showIndicators && (
            <Box sx={{ display: 'flex', gap: 1, mr: 2 }}>
              {indicators.map(({ key, label }) => (
                <Chip
                  key={key}
                  label={label}
                  size="small"
                  color={activeIndicators.has(key) ? 'primary' : 'default'}
                  onClick={() => handleIndicatorToggle(key)}
                  variant={activeIndicators.has(key) ? 'filled' : 'outlined'}
                />
              ))}
            </Box>
          )}

          <IconButton size="small" onClick={handleFullscreen}>
            <Fullscreen />
          </IconButton>

          <IconButton
            size="small"
            onClick={(e) => setMenuAnchor(e.currentTarget)}
          >
            <MoreVert />
          </IconButton>

          <Menu
            anchorEl={menuAnchor}
            open={Boolean(menuAnchor)}
            onClose={() => setMenuAnchor(null)}
          >
            <MenuItem onClick={() => setMenuAnchor(null)}>
              <Settings sx={{ mr: 1 }} />
              Chart Settings
            </MenuItem>
            <MenuItem onClick={() => setMenuAnchor(null)}>
              <ShowChart sx={{ mr: 1 }} />
              Export Chart
            </MenuItem>
          </Menu>
        </Toolbar>
      )}

      <Box position="relative">
        {loading && (
          <Box
            position="absolute"
            top="50%"
            left="50%"
            sx={{ transform: 'translate(-50%, -50%)', zIndex: 10 }}
          >
            <CircularProgress />
          </Box>
        )}

        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}

        <div
          ref={chartContainerRef}
          style={{
            width: '100%',
            height: height,
            opacity: loading ? 0.5 : 1,
          }}
        />
      </Box>
    </Paper>
  );
};

export default TradingChart;
