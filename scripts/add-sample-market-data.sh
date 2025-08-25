#!/bin/bash

# Sample Market Data Insertion Script for InfluxDB
# This script adds sample OHLCV data for testing

INFLUX_URL="http://localhost:8086"
INFLUX_ORG="trading-org"
INFLUX_BUCKET="market-data"
INFLUX_TOKEN="your-super-secret-admin-token"

echo "Adding sample market data to InfluxDB..."

# Function to add OHLCV data point
add_ohlcv_data() {
    local symbol=$1
    local timestamp=$2
    local open=$3
    local high=$4
    local low=$5
    local close=$6
    local volume=$7
    local interval=$8

    curl -XPOST "${INFLUX_URL}/api/v2/write?org=${INFLUX_ORG}&bucket=${INFLUX_BUCKET}" \
        -H "Authorization: Token ${INFLUX_TOKEN}" \
        -H "Content-Type: text/plain; charset=utf-8" \
        --data-binary "ohlcv,symbol=${symbol},interval=${interval} open=${open},high=${high},low=${low},close=${close},volume=${volume} ${timestamp}"
}

# Current timestamp (nanoseconds)
NOW=$(date +%s%N)

# Add NIFTY50 data (current levels around 24,000)
echo "Adding NIFTY50 data..."
add_ohlcv_data "NIFTY50" $NOW 24150.50 24280.75 24120.25 24245.80 125000000 "1d"

# Add RELIANCE data (current levels around 2,900)
echo "Adding RELIANCE data..."
add_ohlcv_data "RELIANCE" $NOW 2945.60 2967.25 2932.15 2954.30 4520000 "1d"

# Add TCS data (current levels around 4,100)
echo "Adding TCS data..."
add_ohlcv_data "TCS" $NOW 4135.40 4156.80 4125.20 4142.75 1850000 "1d"

# Add HDFCBANK data (current levels around 1,650)
echo "Adding HDFCBANK data..."
add_ohlcv_data "HDFCBANK" $NOW 1654.25 1668.90 1642.80 1661.45 3240000 "1d"

# Add ICICIBANK data (current levels around 1,250)
echo "Adding ICICIBANK data..."
add_ohlcv_data "ICICIBANK" $NOW 1248.30 1259.85 1240.15 1252.70 5120000 "1d"

echo "Sample market data added successfully!"
echo "You can verify the data by checking the InfluxDB admin UI at http://localhost:8086"
